import test from "node:test";
import assert from "node:assert/strict";
import { resizeToJpeg } from "../src/image.js";

function mockImages(t, { fail = false, context = true } = {}) {
  const originalImage = globalThis.Image;
  const originalDocument = globalThis.document;
  const released = [];
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = () => "blob:sample";
  URL.revokeObjectURL = (url) => released.push(url);
  globalThis.Image = class {
    width = 1600;
    height = 800;
    set src(value) {
      queueMicrotask(() => fail ? this.onerror() : this.onload());
    }
  };
  const canvas = {
    getContext: () => context ? { drawImage() {} } : null,
    toBlob: (callback) => callback("jpeg"),
  };
  globalThis.document = { createElement: () => canvas };
  t.after(() => {
    globalThis.Image = originalImage;
    globalThis.document = originalDocument;
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  });
  return { released, canvas };
}

test("resizes images and releases the temporary URL", async (t) => {
  const { released, canvas } = mockImages(t);
  assert.equal(await resizeToJpeg({}), "jpeg");
  assert.equal(canvas.width, 800);
  assert.equal(canvas.height, 400);
  assert.deepEqual(released, ["blob:sample"]);
});

test("releases the URL when decoding fails", async (t) => {
  const { released } = mockImages(t, { fail: true });
  await assert.rejects(resizeToJpeg({}), /Could not read image/);
  assert.deepEqual(released, ["blob:sample"]);
});

test("releases the URL when canvas is unavailable", async (t) => {
  const { released } = mockImages(t, { context: false });
  await assert.rejects(resizeToJpeg({}), /Could not prepare image/);
  assert.deepEqual(released, ["blob:sample"]);
});
