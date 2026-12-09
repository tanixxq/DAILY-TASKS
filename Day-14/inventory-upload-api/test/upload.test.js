
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const storageDir = path.join(os.tmpdir(), `inventory-test-${process.pid}`);

process.env.UPLOAD_DIR = storageDir;
process.env.INVENTORY_MANAGER_TOKEN = "test-secret";

const app = require("../src/app");

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once("listening", resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

test.after(async () => {
  await new Promise(resolve => server.close(resolve));
  fs.rmSync(storageDir, { recursive: true, force: true });
});

test("manager can upload and download a valid supplier invoice", async () => {
  const form = new FormData();
  const pdf = new Blob(["%PDF-1.4 test invoice"], {
    type: "application/pdf"
  });

  form.append("invoice", pdf, "supplier-invoice.pdf");

  const uploadResponse = await fetch(`${baseUrl}/api/invoices`, {
    method: "POST",
    headers: { Authorization: "Bearer test-secret" },
    body: form
  });

  assert.equal(uploadResponse.status, 201);

  const result = await uploadResponse.json();
  assert.ok(result.invoiceId);

  const downloadResponse = await fetch(
    `${baseUrl}/api/invoices/${result.invoiceId}`,
    { headers: { Authorization: "Bearer test-secret" } }
  );

  assert.equal(downloadResponse.status, 200);
  assert.match(await downloadResponse.text(), /%PDF-1.4/);
});

test("rejects a file whose content does not match its declared type", async () => {
  const filesBefore = fs.readdirSync(storageDir).length;

  const form = new FormData();
  const fakePdf = new Blob(["This is not a PDF"], {
    type: "application/pdf"
  });

  form.append("invoice", fakePdf, "fake.pdf");

  const response = await fetch(`${baseUrl}/api/invoices`, {
    method: "POST",
    headers: { Authorization: "Bearer test-secret" },
    body: form
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    message: "File content does not match its type"
  });

  assert.equal(fs.readdirSync(storageDir).length, filesBefore);
});

test("rejects requests without manager authentication", async () => {
  const response = await fetch(`${baseUrl}/api/invoices`, {
    method: "POST"
  });

  assert.equal(response.status, 401);
});
