const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
loadDotEnv(path.join(root, ".env.local"));
const archiveRoot = path.join(root, ".prompt-history");

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 4174);
const deerApiBaseUrl = normalizeBaseUrl(
  process.env.DEERAPI_BASE_URL || process.env.COMETAPI_BASE_URL || "https://api.cometapi.com/v1",
);
const deerApiTimeoutMs = Number(process.env.DEERAPI_TIMEOUT_MS || 120000);
const lumaApiBaseUrl = process.env.LUMA_API_BASE_URL || "https://api.lumalabs.ai";
const lumaModelsEndpoint = process.env.LUMA_MODELS_ENDPOINT || "";
const lumaChatEndpoint = process.env.LUMA_CHAT_ENDPOINT || "";
const mjPollTimeoutMs = Number(process.env.MJ_POLL_TIMEOUT_MS || 240000);
const lumaGenTimeoutMs = Number(process.env.LUMA_GEN_TIMEOUT_MS || 120000);

// CometAPI image-generation lineup with proper display names, grouped by
// the three request flows this server supports:
//   - Gemini / Nano Banana -> /v1beta/models/{id}:generateContent
//   - gpt-image            -> /v1/images/generations
//   - Midjourney           -> /mj/submit/imagine + poll
const IMAGE_MODEL_CATALOG = [
  { id: "gemini-3.1-flash-image-preview", name: "Nano Banana 2 · Gemini 3.1 Flash" },
  { id: "gemini-3-pro-image-preview", name: "Nano Banana Pro · Gemini 3 Pro" },
  { id: "gemini-2.5-flash-image", name: "Nano Banana · Gemini 2.5 Flash" },
  { id: "gemini-2.0-flash-exp-image-generation", name: "Gemini 2.0 Flash · image" },
  { id: "gpt-image-2", name: "GPT Image 2" },
  { id: "gpt-image-1.5", name: "GPT Image 1.5" },
  { id: "gpt-image-1", name: "GPT Image 1" },
  { id: "gpt-image-1-mini", name: "GPT Image 1 mini" },
  { id: "midjourney", name: "Midjourney" },
  { id: "niji-journey", name: "Niji Journey" },
];

listenWithFallback(port);

function listenWithFallback(desiredPort) {
  const server = createServer();
  server.once("error", (error) => {
    if (error.code === "EADDRINUSE") {
      listenWithFallback(desiredPort + 1);
      return;
    }
    console.error(error);
    process.exitCode = 1;
  });
  server.listen(desiredPort, host, () => {
    console.log(`Prompt compiler running at http://${host}:${desiredPort}/`);
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || `${host}:${port}`}`);

      if (req.method === "GET" && url.pathname === "/api/deer/status") {
        return sendJson(res, 200, {
          configured: Boolean(imageApiKey()),
          keyPath: path.join(root, ".env.local"),
        });
      }

      if (req.method === "GET" && url.pathname === "/api/deer/models") {
        return handleDeerModels(res);
      }

      if (req.method === "GET" && url.pathname === "/api/luma/models") {
        return handleLumaModels(res);
      }

      if (req.method === "POST" && url.pathname === "/api/luma/validate") {
        return handleLumaValidation(req, res);
      }

      if (req.method === "POST" && url.pathname === "/api/luma/generate") {
        return handleLumaGenerate(req, res);
      }

      if (req.method === "POST" && url.pathname === "/api/deer/generate") {
        return handleImageGeneration(req, res);
      }

      if (req.method === "POST" && url.pathname === "/api/archive/save") {
        return handleArchiveSave(req, res);
      }

      if (req.method === "POST" && url.pathname === "/api/archive/image") {
        return handleArchiveImage(req, res);
      }

      if (req.method === "GET" && url.pathname === "/api/archive/list") {
        return handleArchiveList(res);
      }

      if (req.method === "GET" && url.pathname.startsWith("/api/archive/item/")) {
        return handleArchiveItem(url.pathname, res);
      }

      if (req.method === "GET" && url.pathname.startsWith("/api/archive/asset/")) {
        return handleArchiveAsset(url.pathname, res);
      }

      if (req.method !== "GET") {
        return sendText(res, 405, "Method not allowed");
      }

      return serveStatic(url.pathname, res);
    } catch (error) {
      return sendJson(res, 500, { error: error.message || "Internal server error" });
    }
  });
}

async function handleImageGeneration(req, res) {
  const apiKey = imageApiKey();
  if (!apiKey) {
    return sendJson(res, 500, {
      error: `未配置 COMETAPI_API_KEY，请写入 ${path.join(root, ".env.local")}`,
    });
  }

  const body = await readJson(req);
  const prompt = String(body.prompt || "").trim();
  if (!prompt) {
    return sendJson(res, 400, { error: "缺少提示词。" });
  }

  const model = body.model || "gemini-3.1-flash-image-preview";
  const aspectRatio = body.aspectRatio || "1:1";
  const imagePrompt = [
    prompt,
    "Generate one clean image for image-to-3D reconstruction.",
    "Keep one centered subject, clear silhouette, no extra scenery, no text, no watermark.",
  ].join("\n");

  const provider = imageProviderFor(model);
  if (provider === "gpt-image") {
    return generateWithGptImage(res, apiKey, model, imagePrompt, aspectRatio);
  }
  if (provider === "midjourney") {
    return generateWithMidjourney(res, apiKey, model, imagePrompt, aspectRatio);
  }
  return generateWithGemini(res, apiKey, model, imagePrompt, aspectRatio);
}

// Route a model id to the provider flow that can actually drive it.
function imageProviderFor(model) {
  const text = String(model || "").toLowerCase();
  if (text.includes("midjourney") || text.includes("niji")) return "midjourney";
  if (text.startsWith("gpt-image")) return "gpt-image";
  return "gemini";
}

// gpt-image only supports a fixed set of sizes; map the aspect ratio.
function gptImageSize(aspectRatio) {
  const ratio = String(aspectRatio || "1:1");
  if (/16:9|3:2|landscape/i.test(ratio)) return "1536x1024";
  if (/9:16|2:3|portrait/i.test(ratio)) return "1024x1536";
  return "1024x1024";
}

// Gemini / Nano Banana — native Google generateContent endpoint.
async function generateWithGemini(res, apiKey, model, imagePrompt, aspectRatio) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), deerApiTimeoutMs);

  let upstream;
  try {
    upstream = await fetch(
      upstreamUrl(`/v1beta/models/${encodeURIComponent(model)}:generateContent`),
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: imagePrompt }] }],
          generationConfig: {
            // Image only — skip the extra text generation for lower latency.
            responseModalities: ["IMAGE"],
            imageConfig: { aspectRatio },
          },
        }),
      },
    );
  } catch (error) {
    const isAbort = error.name === "AbortError";
    return sendJson(res, isAbort ? 504 : 502, {
      error: isAbort
        ? "CometAPI 生图超时。"
        : `无法连接 CometAPI：${formatNetworkError(error)}。`,
    });
  } finally {
    clearTimeout(timeout);
  }

  const raw = await upstream.text();
  const payload = safeJsonParse(raw);

  if (!upstream.ok) {
    return sendJson(res, upstream.status, {
      error: extractErrorMessage(payload) || raw || `CometAPI 请求失败（${upstream.status}）。`,
    });
  }

  const image = extractImage(payload);
  if (!image) {
    return sendJson(res, 502, {
      error: `CometAPI 返回中不包含图片。${describeImagePayload(payload, raw)}`,
    });
  }

  return sendJson(res, 200, image);
}

// gpt-image — OpenAI-style images/generations endpoint.
async function generateWithGptImage(res, apiKey, model, imagePrompt, aspectRatio) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), deerApiTimeoutMs);

  let upstream;
  try {
    upstream = await fetch(upstreamUrl("/v1/images/generations"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        prompt: imagePrompt,
        size: gptImageSize(aspectRatio),
        n: 1,
        output_format: "png",
      }),
    });
  } catch (error) {
    const isAbort = error.name === "AbortError";
    return sendJson(res, isAbort ? 504 : 502, {
      error: isAbort
        ? "CometAPI 生图超时。"
        : `无法连接 CometAPI：${formatNetworkError(error)}。`,
    });
  } finally {
    clearTimeout(timeout);
  }

  const raw = await upstream.text();
  const payload = safeJsonParse(raw);

  if (!upstream.ok) {
    return sendJson(res, upstream.status, {
      error: extractErrorMessage(payload) || raw || `CometAPI 请求失败（${upstream.status}）。`,
    });
  }

  const image = extractImage(payload);
  if (!image) {
    return sendJson(res, 502, {
      error: `CometAPI 返回中不包含图片。${describeImagePayload(payload, raw)}`,
    });
  }

  return sendJson(res, 200, image);
}

// Midjourney — async: submit an imagine task, then poll until it resolves.
// Output is Midjourney's 2x2 grid image URL.
async function generateWithMidjourney(res, apiKey, model, imagePrompt, aspectRatio) {
  const botType = /niji/i.test(model) ? "NIJI_JOURNEY" : "MID_JOURNEY";
  const arParam = aspectRatio && aspectRatio !== "1:1" ? ` --ar ${aspectRatio}` : "";
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  let taskId;
  try {
    const submit = await fetch(upstreamUrl("/mj/submit/imagine"), {
      method: "POST",
      headers,
      body: JSON.stringify({
        prompt: `${imagePrompt}${arParam}`,
        botType,
        base64Array: [],
        accountFilter: { modes: ["FAST"] },
      }),
    });
    const submitPayload = safeJsonParse(await submit.text());
    taskId = submitPayload.result;
    if (!submit.ok || !taskId) {
      return sendJson(res, 502, {
        error: submitPayload.description || extractErrorMessage(submitPayload) || "Midjourney 提交失败。",
      });
    }
  } catch (error) {
    return sendJson(res, 502, {
      error: `无法连接 CometAPI Midjourney：${formatNetworkError(error)}。`,
    });
  }

  const deadline = Date.now() + mjPollTimeoutMs;
  while (Date.now() < deadline) {
    await sleep(4000);
    let task;
    try {
      const fetchRes = await fetch(upstreamUrl(`/mj/task/${encodeURIComponent(taskId)}/fetch`), {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      task = safeJsonParse(await fetchRes.text());
    } catch (error) {
      continue;
    }

    if (task.status === "SUCCESS" && task.imageUrl) {
      return sendJson(res, 200, { imageUrl: task.imageUrl, source: "midjourney" });
    }
    if (task.status === "FAILURE") {
      return sendJson(res, 502, { error: task.failReason || "Midjourney 生成失败。" });
    }
  }

  return sendJson(res, 504, { error: "Midjourney 生成超时。" });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handleDeerModels(res) {
  const apiKey = imageApiKey();
  if (!apiKey) {
    return sendJson(res, 200, {
      configured: false,
      models: IMAGE_MODEL_CATALOG,
      note: "未配置 COMETAPI_API_KEY，显示默认生图模型。",
    });
  }

  try {
    const response = await fetch(upstreamUrl("/v1beta/models"), {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return sendJson(res, 200, {
        configured: true,
        models: IMAGE_MODEL_CATALOG,
        note: extractErrorMessage(payload) || "无法获取 CometAPI 模型列表，显示默认生图模型。",
      });
    }

    // Keep catalog entries the key can actually reach. Midjourney runs
    // through a separate async flow that isn't in the model list, so it
    // is always offered.
    const liveIds = new Set(normalizeModelPayload(payload).map((model) => model.id));
    const models = IMAGE_MODEL_CATALOG.filter(
      (model) => isAlwaysOnImageModel(model.id) || liveIds.has(model.id),
    );

    return sendJson(res, 200, {
      configured: true,
      models: models.length ? models : IMAGE_MODEL_CATALOG,
      note: `已加载 ${models.length} 个 CometAPI 生图模型。`,
    });
  } catch (error) {
    return sendJson(res, 200, {
      configured: true,
      models: IMAGE_MODEL_CATALOG,
      note: `无法连接 CometAPI 模型列表：${formatNetworkError(error)}。显示默认生图模型。`,
    });
  }
}

function isAlwaysOnImageModel(id) {
  const text = String(id || "").toLowerCase();
  return text.includes("midjourney") || text.includes("niji");
}

async function handleLumaModels(res) {
  const localModel = {
    id: "local-semantic-compiler",
    name: "Local semantic compiler",
  };
  const configuredPromptModels = parseModelList(process.env.LUMA_PROMPT_MODELS).map((id) => ({
    id,
    name: id,
  }));
  const defaultLumaModels = [
    { id: "luma-photon-flash-1", name: "Luma Photon Flash 1" },
    { id: "luma-photon-1", name: "Luma Photon 1" },
    { id: "luma-ray-2", name: "Luma Ray 2" },
    { id: "luma-ray-flash-2", name: "Luma Ray Flash 2" },
  ];
  const apiKey = process.env.LUMA_API_KEY || process.env.LUMA_API_TOKEN;

  if (!apiKey || !lumaModelsEndpoint) {
    if (!apiKey) {
      return sendJson(res, 200, {
        configured: false,
        models: [localModel, ...configuredPromptModels],
        note: "尚未配置 LUMA_API_KEY，本地编译器已启用。",
      });
    }

    const probe = await probeLumaKey(apiKey);
    return sendJson(res, 200, {
      configured: probe.ok,
      models: [localModel, ...(configuredPromptModels.length ? configuredPromptModels : defaultLumaModels)],
      note: probe.ok
        ? configuredPromptModels.length
          ? "LUMA_API_KEY 有效，显示配置的提示词模型白名单。"
          : "LUMA_API_KEY 有效，显示当前默认 Lumina 模型集。"
        : `LUMA_API_KEY 已配置，但无法在线探测权限。${probe.note}`,
    });
  }

  try {
    const endpoint = lumaModelsEndpoint.startsWith("http")
      ? lumaModelsEndpoint
      : `${lumaApiBaseUrl}${lumaModelsEndpoint}`;
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return sendJson(res, 200, {
        configured: true,
        models: [localModel, ...configuredPromptModels],
        note: extractErrorMessage(payload) || "无法获取 Lumina 模型列表，本地编译器已启用。",
      });
    }

    const models = normalizeModelPayload(payload)
      .filter((model) => isUsablePromptModel(model.id))
      .map((model) => ({
        id: model.id,
        name: model.name || model.id,
      }));

    return sendJson(res, 200, {
      // Keep the offline local compiler available alongside the live
      // provider list so prompt generation never loses its fallback.
      configured: true,
      models: models.length ? [localModel, ...models] : [localModel],
      note: models.length
        ? `已从配置的密钥加载 ${models.length} 个提示词模型。`
        : "未返回任何提示词模型，本地编译器已启用。",
    });
  } catch (error) {
    return sendJson(res, 200, {
      configured: true,
      models: [localModel, ...configuredPromptModels],
      note: `无法连接 Lumina 模型列表：${formatNetworkError(error)}。本地编译器已启用。`,
    });
  }
}

async function handleLumaValidation(req, res) {
  const apiKey = process.env.LUMA_API_KEY || process.env.LUMA_API_TOKEN;
  const body = await readJson(req);
  const model = String(body.model || "").trim();
  if (!model) {
    return sendJson(res, 400, { ok: false, error: "缺少提示词模型。" });
  }

  if (model === "local-semantic-compiler") {
    return sendJson(res, 200, {
      ok: true,
      model,
      note: "本地编译器始终可用。",
    });
  }

  if (!apiKey) {
    return sendJson(res, 200, {
      ok: false,
      model,
      note: "未配置 LUMA_API_KEY。",
    });
  }

  const endpoint = lumaChatEndpoint || `${lumaApiBaseUrl.replace(/\/$/, "")}/v1/chat/completions`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Reply with OK only." }],
        max_tokens: 8,
      }),
    });

    const raw = await response.text();
    const payload = safeJsonParse(raw);
    if (!response.ok) {
      return sendJson(res, 200, {
        ok: false,
        model,
        status: response.status,
        note: extractErrorMessage(payload) || raw || `校验请求失败（${response.status}）。`,
      });
    }

    return sendJson(res, 200, {
      ok: true,
      model,
      endpoint,
      note: extractTextResponse(payload) || "模型已接受校验请求。",
    });
  } catch (error) {
    return sendJson(res, 200, {
      ok: false,
      model,
      note:
        error.name === "AbortError"
          ? "校验请求超时。"
          : `无法连接提示词模型端点：${formatNetworkError(error)}。`,
    });
  } finally {
    clearTimeout(timeout);
  }
}

// Run the selected Lumina model as a chat-completions prompt generator.
// The client builds the messages from the local identity analysis; this
// just proxies to the provider and returns the raw text.
async function handleLumaGenerate(req, res) {
  const apiKey = process.env.LUMA_API_KEY || process.env.LUMA_API_TOKEN;
  const body = await readJson(req);
  const model = String(body.model || "").trim();
  const messages = Array.isArray(body.messages) ? body.messages : null;
  if (!model || !messages) {
    return sendJson(res, 400, { ok: false, error: "缺少 model 或 messages。" });
  }
  if (!apiKey) {
    return sendJson(res, 200, { ok: false, error: "未配置 LUMA_API_KEY。" });
  }

  const endpoint = lumaChatEndpoint || `${lumaApiBaseUrl.replace(/\/$/, "")}/v1/chat/completions`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), lumaGenTimeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages,
        temperature: typeof body.temperature === "number" ? body.temperature : 0.9,
        max_tokens: Number(body.max_tokens) || 2400,
      }),
    });

    const raw = await response.text();
    const payload = safeJsonParse(raw);
    if (!response.ok) {
      return sendJson(res, 200, {
        ok: false,
        error: extractErrorMessage(payload) || raw || `生成请求失败（${response.status}）。`,
      });
    }

    const content = extractTextResponse(payload);
    if (!content) {
      return sendJson(res, 200, {
        ok: false,
        error: `提示词模型返回了空正文。${describeTextPayload(payload, raw)}`,
      });
    }

    return sendJson(res, 200, { ok: true, content });
  } catch (error) {
    return sendJson(res, 200, {
      ok: false,
      error:
        error.name === "AbortError"
          ? "生成请求超时。"
          : `无法连接提示词模型端点：${formatNetworkError(error)}。`,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function handleArchiveSave(req, res) {
  const body = await readJson(req, 10 * 1024 * 1024);
  const incoming = body.record && typeof body.record === "object" ? body.record : body;
  if (!incoming || typeof incoming !== "object") {
    return sendJson(res, 400, { ok: false, error: "Missing archive record." });
  }

  ensureArchiveRoot();
  const now = new Date().toISOString();
  const id = safeArchiveId(incoming.archive_id || incoming.id) || createArchiveId(incoming.raw_tag || incoming.route_tag);
  const existing = readArchiveRecord(id);
  const record = {
    ...incoming,
    id,
    archive_id: id,
    created_at: existing?.created_at || incoming.created_at || now,
    updated_at: now,
  };

  record.prompts = mergePromptImages(
    Array.isArray(record.prompts) ? record.prompts : [],
    Array.isArray(existing?.prompts) ? existing.prompts : [],
  );

  writeArchiveRecord(record);
  return sendJson(res, 200, { ok: true, id, item: summarizeArchive(record) });
}

async function handleArchiveImage(req, res) {
  const body = await readJson(req, 40 * 1024 * 1024);
  const id = safeArchiveId(body.archive_id || body.id);
  const promptIndex = Number(body.prompt_index);
  const imageUrl = String(body.imageUrl || body.image_url || "").trim();

  if (!id) return sendJson(res, 400, { ok: false, error: "Missing archive_id." });
  if (!Number.isInteger(promptIndex) || promptIndex < 0) {
    return sendJson(res, 400, { ok: false, error: "Invalid prompt_index." });
  }
  if (!imageUrl) return sendJson(res, 400, { ok: false, error: "Missing imageUrl." });

  const record = readArchiveRecord(id);
  if (!record) return sendJson(res, 404, { ok: false, error: "Archive record not found." });

  const imageData = await loadArchiveImageData(imageUrl);
  const imagesDir = path.join(archiveDir(id), "images");
  fs.mkdirSync(imagesDir, { recursive: true });

  const ext = imageData.ext || "png";
  const file = `prompt-${promptIndex + 1}-${Date.now()}.${ext}`;
  const filePath = path.join(imagesDir, file);
  fs.writeFileSync(filePath, imageData.buffer);

  const image = {
    file: `images/${file}`,
    url: `/api/archive/asset/${encodeURIComponent(id)}/images/${encodeURIComponent(file)}`,
    source: String(body.source || "cometapi"),
    model: String(body.model || ""),
    prompt_index: promptIndex,
    mime_type: imageData.mimeType,
    saved_at: new Date().toISOString(),
  };

  if (!Array.isArray(record.prompts)) record.prompts = [];
  while (record.prompts.length <= promptIndex) {
    record.prompts.push({ prompt: "", variation_axes: [], validation: { status: "PASS", issues: [] } });
  }
  if (!Array.isArray(record.prompts[promptIndex].images)) record.prompts[promptIndex].images = [];
  record.prompts[promptIndex].images.push(image);
  record.updated_at = image.saved_at;
  writeArchiveRecord(record);

  return sendJson(res, 200, { ok: true, id, image });
}

function handleArchiveList(res) {
  ensureArchiveRoot();
  const items = fs
    .readdirSync(archiveRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => readArchiveRecord(entry.name))
    .filter(Boolean)
    .map(summarizeArchive)
    .sort((a, b) => String(b.updated_at || b.created_at).localeCompare(String(a.updated_at || a.created_at)));

  return sendJson(res, 200, { ok: true, items });
}

function handleArchiveItem(pathname, res) {
  const id = safeArchiveId(decodeURIComponent(pathname.slice("/api/archive/item/".length)));
  const record = id ? readArchiveRecord(id) : null;
  if (!record) return sendJson(res, 404, { ok: false, error: "Archive record not found." });
  return sendJson(res, 200, { ok: true, item: record });
}

function handleArchiveAsset(pathname, res) {
  ensureArchiveRoot();
  const relativeUrl = decodeURIComponent(pathname.slice("/api/archive/asset/".length));
  const parts = relativeUrl.split("/").filter(Boolean);
  const id = safeArchiveId(parts.shift());
  if (!id || !parts.length) return sendText(res, 404, "Not found");

  const filePath = path.resolve(archiveDir(id), ...parts);
  const rootPath = path.resolve(archiveRoot);
  const relative = path.relative(rootPath, filePath);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return sendText(res, 403, "Forbidden");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) return sendText(res, 404, "Not found");
    res.writeHead(200, {
      "Content-Type": `${contentTypeFor(filePath)}; charset=binary`,
      "Cache-Control": "no-store",
    });
    res.end(data);
  });
}

async function probeLumaKey(apiKey) {
  const candidates = [
    `${lumaApiBaseUrl}/dream-machine/v1/generations`,
    `${lumaApiBaseUrl}/v1/generations`,
    `${lumaApiBaseUrl}/generations`,
  ];

  for (const endpoint of candidates) {
    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: { Authorization: `Bearer ${apiKey}` },
      });

      if (response.ok || response.status === 400 || response.status === 405) {
        return {
          ok: true,
          note: `已通过 ${endpoint} 探测到 Luma 密钥有效。`,
        };
      }

      if (response.status === 401 || response.status === 403) {
        return {
          ok: false,
          note: `Luma 在 ${endpoint} 拒绝了该密钥（${response.status}）。`,
        };
      }
    } catch (error) {
      continue;
    }
  }

  return {
    ok: false,
    note: "无法对公开基础端点校验该 Luma 密钥。",
  };
}

function serveStatic(pathname, res) {
  const requested = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.resolve(root, `.${decodeURIComponent(requested)}`);

  if (!filePath.startsWith(root)) {
    return sendText(res, 403, "Forbidden");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      return sendText(res, 404, "Not found");
    }

    const ext = path.extname(filePath).toLowerCase();
    const type =
      ext === ".css"
        ? "text/css"
        : ext === ".js"
          ? "text/javascript"
          : ext === ".html"
            ? "text/html"
            : "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": `${type}; charset=utf-8`,
      "Cache-Control": "no-store",
    });
    res.end(data);
  });
}

function extractImage(payload) {
  const openAiImage = payload?.data?.[0];
  if (openAiImage?.b64_json) {
    return { imageUrl: `data:image/png;base64,${openAiImage.b64_json}`, source: "gpt-image" };
  }
  if (openAiImage?.url) {
    return { imageUrl: openAiImage.url, source: "gpt-image" };
  }
  if (openAiImage?.image_url) {
    return { imageUrl: openAiImage.image_url, source: "gpt-image" };
  }
  if (openAiImage?.image?.url) {
    return { imageUrl: openAiImage.image.url, source: "gpt-image" };
  }
  if (openAiImage?.image?.b64_json) {
    return { imageUrl: `data:image/png;base64,${openAiImage.image.b64_json}`, source: "gpt-image" };
  }

  const parts = payload?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    const inline = part.inlineData || part.inline_data;
    if (inline?.data) {
      return {
        imageUrl: `data:${inline.mimeType || inline.mime_type || "image/png"};base64,${inline.data}`,
        source: "gemini",
      };
    }
    if (part.fileData?.fileUri || part.file_data?.file_uri) {
      return { imageUrl: part.fileData?.fileUri || part.file_data?.file_uri, source: "gemini" };
    }
    if (part.imageUrl?.url || part.image_url?.url) {
      return { imageUrl: part.imageUrl?.url || part.image_url?.url, source: "gemini" };
    }
  }

  return null;
}

function describeImagePayload(payload, raw) {
  const message = extractErrorMessage(payload);
  if (message) return `上游消息：${message}`;
  const text = extractTextResponse(payload);
  if (text) return `上游只返回了文本：${text.slice(0, 240)}`;
  const keys = payload && typeof payload === "object" ? Object.keys(payload).slice(0, 12).join(", ") : "";
  const rawSnippet = String(raw || "").slice(0, 240);
  return keys ? `响应字段：${keys}。${rawSnippet}` : rawSnippet ? `响应摘要：${rawSnippet}` : "";
}

function extractTextResponse(payload) {
  const choice = payload?.choices?.[0];
  const content = choice?.message?.content || choice?.text || choice?.delta?.content;
  const normalized = normalizeTextContent(content);
  if (normalized) return normalized;

  const parts = payload?.candidates?.[0]?.content?.parts || [];
  return parts.map((part) => part.text).filter(Boolean).join(" ").trim();
}

function normalizeTextContent(content) {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (typeof part?.text === "string") return part.text;
        if (typeof part?.content === "string") return part.content;
        if (typeof part?.input_text === "string") return part.input_text;
        if (typeof part?.output_text === "string") return part.output_text;
        return "";
      })
      .filter(Boolean)
      .join("\n")
      .trim();
  }
  return "";
}

function describeTextPayload(payload, raw) {
  const choice = payload?.choices?.[0];
  const finish = choice?.finish_reason ? `finish_reason=${choice.finish_reason}` : "";
  const messageKeys =
    choice?.message && typeof choice.message === "object"
      ? `message fields=${Object.keys(choice.message).slice(0, 12).join(", ")}`
      : "";
  const usage = payload?.usage ? `usage=${JSON.stringify(payload.usage).slice(0, 220)}` : "";
  const rawSnippet = String(raw || "").slice(0, 240);
  return [finish, messageKeys, usage, rawSnippet ? `raw=${rawSnippet}` : ""].filter(Boolean).join("；");
}

function readJson(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let body = "";
    let rejected = false;
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > maxBytes) {
        rejected = true;
        req.destroy();
        reject(new Error("Request body too large."));
      }
    });
    req.on("end", () => {
      if (!rejected) resolve(safeJsonParse(body || "{}"));
    });
    req.on("error", (error) => {
      if (!rejected) reject(error);
    });
  });
}

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

function extractErrorMessage(payload) {
  return payload?.error?.message || payload?.message || payload?.error;
}

function formatNetworkError(error) {
  const parts = [error.message || "network request failed"];
  if (error.cause?.code) parts.push(error.cause.code);
  if (error.cause?.hostname) parts.push(error.cause.hostname);
  if (error.cause?.address) parts.push(error.cause.address);
  if (error.cause?.port) parts.push(`port ${error.cause.port}`);
  return parts.join(" | ");
}

function normalizeBaseUrl(value) {
  return String(value || "").trim().replace(/\/+$/, "");
}

function imageApiKey() {
  return process.env.COMETAPI_API_KEY || process.env.DEERAPI_API_KEY;
}

function upstreamUrl(pathname) {
  const pathnameWithSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (deerApiBaseUrl.endsWith("/v1") && pathnameWithSlash.startsWith("/v1/")) {
    return `${deerApiBaseUrl}${pathnameWithSlash.slice(3)}`;
  }
  if (deerApiBaseUrl.endsWith("/v1") && pathnameWithSlash.startsWith("/v1beta/")) {
    return `${deerApiBaseUrl.slice(0, -3)}${pathnameWithSlash}`;
  }
  return `${deerApiBaseUrl}${pathnameWithSlash}`;
}

function parseModelList(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function modelRecord(id) {
  return { id, name: id };
}

function normalizeModelPayload(payload) {
  const source =
    payload?.models ||
    payload?.data ||
    payload?.items ||
    payload?.available_models ||
    (Array.isArray(payload) ? payload : []);

  if (!Array.isArray(source)) return [];

  return source
    .map((item) => {
      if (typeof item === "string") return { id: cleanModelId(item), name: cleanModelId(item), raw: item };
      const rawId = item.id || item.name || item.model || item.model_id || item.displayName || item.display_name;
      const id = cleanModelId(rawId);
      if (!id) return null;
      return {
        id,
        name: item.displayName || item.display_name || item.name || id,
        raw: item,
      };
    })
    .filter(Boolean);
}

function ensureArchiveRoot() {
  fs.mkdirSync(archiveRoot, { recursive: true });
}

function safeArchiveId(value) {
  return String(value || "")
    .replace(/[^a-zA-Z0-9._-]/g, "")
    .slice(0, 140);
}

function archiveDir(id) {
  return path.join(archiveRoot, safeArchiveId(id));
}

function archiveRecordPath(id) {
  return path.join(archiveDir(id), "record.json");
}

function createArchiveId(tag) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const slug = slugifyForArchive(tag || "tag");
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${stamp}-${slug}-${suffix}`;
}

function slugifyForArchive(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "tag";
}

function readArchiveRecord(id) {
  const cleanId = safeArchiveId(id);
  if (!cleanId) return null;
  const file = archiveRecordPath(cleanId);
  if (!fs.existsSync(file)) return null;
  return safeJsonParse(fs.readFileSync(file, "utf8"));
}

function writeArchiveRecord(record) {
  const id = safeArchiveId(record.id || record.archive_id);
  if (!id) throw new Error("Archive id is empty.");
  const dir = archiveDir(id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(archiveRecordPath(id), `${JSON.stringify(record, null, 2)}\n`, "utf8");
}

function mergePromptImages(prompts, existingPrompts) {
  return prompts.map((prompt, index) => {
    const images = Array.isArray(prompt.images)
      ? prompt.images
      : Array.isArray(existingPrompts[index]?.images)
        ? existingPrompts[index].images
        : [];
    return { ...prompt, images };
  });
}

function summarizeArchive(record) {
  const prompts = Array.isArray(record.prompts) ? record.prompts : [];
  const images = prompts.flatMap((prompt) => (Array.isArray(prompt.images) ? prompt.images : []));
  return {
    id: record.id || record.archive_id,
    created_at: record.created_at,
    updated_at: record.updated_at,
    raw_tag: record.raw_tag || record.route_tag || "",
    route_tag: record.route_tag || "",
    locked_identity: record.locked_identity?.locked_identity || record.locked_identity || "",
    asset_form_mode: record.asset_form_mode || "",
    prompt_model: record.prompt_model || "",
    prompt_source: record.prompt_source || "",
    prompt_count: prompts.length,
    image_count: images.length,
    thumbnail_url: images[0]?.url || "",
  };
}

async function loadArchiveImageData(imageUrl) {
  const dataMatch = imageUrl.match(/^data:([^;,]+)?;base64,(.+)$/);
  if (dataMatch) {
    const mimeType = dataMatch[1] || "image/png";
    return {
      buffer: Buffer.from(dataMatch[2], "base64"),
      mimeType,
      ext: extensionForMime(mimeType),
    };
  }

  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Unable to fetch image for archive (${response.status}).`);
  }
  const mimeType = response.headers.get("content-type")?.split(";")[0] || "image/png";
  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    mimeType,
    ext: extensionForMime(mimeType) || extensionForPath(new URL(imageUrl).pathname) || "png",
  };
}

function extensionForMime(mimeType) {
  const text = String(mimeType || "").toLowerCase();
  if (text.includes("jpeg") || text.includes("jpg")) return "jpg";
  if (text.includes("webp")) return "webp";
  if (text.includes("gif")) return "gif";
  if (text.includes("png")) return "png";
  return "";
}

function extensionForPath(filePath) {
  return path.extname(filePath || "").replace(".", "").toLowerCase();
}

function contentTypeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  if (ext === ".json") return "application/json";
  return "image/png";
}

function cleanModelId(value) {
  return String(value || "")
    .replace(/^models\//, "")
    .trim();
}

// Prompt models are used as chat-completions LLMs for prompt text.
// Drop rerank / embedding entries the gateway lists — they aren't
// chat models and would fail if selected as a prompt model.
function isUsablePromptModel(id) {
  const text = String(id || "").toLowerCase();
  // Non-chat tasks: embedding (incl. bge), rerank, moderation, audio.
  if (/(rerank|embedding|embed|moderation|whisper|tts|^bge|all-proxy)/.test(text)) return false;
  // Image-generation models can't serve as chat/prompt LLMs.
  if (text.includes("image")) return false;
  return true;
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function sendText(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}

function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
    if (key && !process.env[key]) process.env[key] = value;
  }
}
