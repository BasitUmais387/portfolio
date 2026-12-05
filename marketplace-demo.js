/* The web UI calls the same Python ListingStore as app.py. JavaScript does not
   simulate listing changes. It renders state and saves the SQLite file locally. */
const dbPath = '/workbench-browser.db';
const storageKey = 'mbu-workbench-sqlite-v1';
let python;

async function startPython() {
  const code = await fetch('./marketplace-listings.py');
  if (!code.ok) throw new Error('The Python listing code could not be loaded.');
  python = await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/' });
  try {
    await python.runPythonAsync('import sqlite3');
  } catch {
    await python.loadPackage('sqlite3');
  }
  python.FS.writeFile('/listings.py', await code.text());
  let stored = null;
  try { stored = localStorage.getItem(storageKey); } catch { /* Browser storage may be disabled. */ }
  if (stored) {
    python.FS.writeFile(dbPath, Uint8Array.from(atob(stored), char => char.charCodeAt(0)));
  }
  await python.runPythonAsync(`
import json
import os
import sys
sys.path.insert(0, "/")
from listings import ListingStore, Item, batch_count, CATEGORIES, CONDITIONS, OPTIONS

demo_db = "${dbPath}"
first_run = not os.path.exists(demo_db)
workbench = ListingStore(demo_db)
if first_run:
    workbench.seed_examples()

def handle(payload):
    action = payload["action"]
    if action == "state":
        rows = {name: [dict(row) for row in workbench.browse(name)] for name in ("draft", "active")}
        return rows | {"categories": CATEGORIES, "conditions": CONDITIONS, "options": OPTIONS}
    count = batch_count(payload["count"])
    if action == "draft":
        item = Item.from_form(**payload["item"])
        ids = workbench.add_drafts(item, count)
        return {"message": f"Saved {len(ids)} local drafts."}
    if action not in {"renew", "delete"}:
        raise ValueError("Unknown action.")
    changed = workbench.apply(action, payload["ids"], count)
    verb = "Renewed" if action == "renew" else "Deleted"
    return {"message": f"{verb} {changed} sample listing(s)."}

def run_demo(raw_request):
    try:
        return json.dumps(handle(json.loads(raw_request)))
    except (ValueError, KeyError, TypeError) as error:
        return json.dumps({"error": str(error)})
`);
}

async function pythonAction(payload) {
  python.globals.set('browser_request', JSON.stringify(payload));
  const result = JSON.parse(await python.runPythonAsync('run_demo(browser_request)'));
  if (result.error) throw new Error(result.error);
  if (payload.action !== 'state') {
    try {
      const bytes = python.FS.readFile(dbPath);
      const chunks = [];
      for (let offset = 0; offset < bytes.length; offset += 8192) {
        chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)));
      }
      localStorage.setItem(storageKey, btoa(chunks.join('')));
    } catch {
      result.message += ' Browser storage unavailable; changes will last until reload.';
    }
  }
  return result;
}

const create = document.querySelector('#create-form');
const batch = document.querySelector('#batch-form');
const dialog = document.querySelector('#review');
const notice = document.querySelector('#notice');
const confirm = document.querySelector('#confirm');
let state;
let pending;

function note(text, error = false) {
  notice.textContent = text;
  notice.dataset.error = String(error);
}

function option(text) {
  const el = document.createElement('option');
  el.value = el.textContent = text;
  return el;
}

async function refresh() {
  state = await pythonAction({ action: 'state' });
  const drafts = document.querySelector('#drafts');
  drafts.replaceChildren(...state.draft.map(row => {
    const el = document.createElement('li');
    el.textContent = `#${row.id}  ${row.title} · ${(row.price_minor / 100).toFixed(2)}`;
    return el;
  }));
  if (!state.draft.length) drafts.textContent = 'No drafts yet.';
  drawRows();
}

function drawRows() {
  const rows = document.querySelector('#rows');
  [...rows.querySelectorAll('.row')].forEach(row => row.remove());
  for (const item of state.active) {
    const row = document.createElement('label');
    row.className = 'row';
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.name = 'listing';
    check.value = String(item.id);
    check.disabled = batch.elements.action.value === 'renew' && Boolean(item.renewed_at);
    row.append(check, item.title + (item.renewed_at ? ' · renewed' : ''));
    rows.append(row);
  }
}

function review(payload, text, rows = []) {
  pending = payload;
  document.querySelector('#review-copy').textContent = text;
  const list = document.querySelector('#review-rows');
  list.replaceChildren(...rows.map(row => {
    const li = document.createElement('li');
    li.textContent = row;
    return li;
  }));
  dialog.showModal();
}

create.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(create);
  const fields = ['title', 'price', 'description', 'category', 'condition', 'tags'];
  const item = Object.fromEntries(fields.map(key => [key, values.get(key)]));
  item.options = values.getAll('options');
  const count = values.get('count');
  review({ action: 'draft', count, item }, `Save ${count} local draft(s) for “${item.title}”? Nothing will be published.`);
});

batch.elements.action.addEventListener('change', drawRows);
batch.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(batch);
  const count = values.get('count');
  const action = values.get('action');
  const ids = values.getAll('listing').map(Number);
  if (ids.length !== Number(count)) return note(`You entered ${count} but selected ${ids.length}. No listings changed.`, true);
  const names = state.active.filter(row => ids.includes(row.id)).map(row => `#${row.id} ${row.title}`);
  review({ action, count, ids }, `${action === 'renew' ? 'Renew' : 'Delete'} ${count} sample listing(s)?`, names);
});

document.querySelector('#cancel').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { pending = null; });
confirm.addEventListener('click', async () => {
  const data = pending;
  if (!data) return;
  confirm.disabled = true;
  try {
    const result = await pythonAction(data);
    dialog.close();
    note(result.message);
    await refresh();
  } catch (err) {
    dialog.close();
    note(err.message, true);
  } finally {
    confirm.disabled = false;
  }
});

startPython().then(refresh).then(() => {
  create.elements.category.append(...state.categories.map(option));
  create.elements.condition.append(...state.conditions.map(option));
  for (const value of state.options) {
    const label = document.createElement('label');
    const field = document.createElement('input');
    field.name = 'options';
    field.type = 'checkbox';
    field.value = value;
    label.append(field, value);
    document.querySelector('#options').append(label);
  }
  for (const form of [create, batch]) form.querySelector('button[type=submit]').disabled = false;
  document.querySelector('#runtime').textContent = 'Python and SQLite are running locally in this browser.';
}).catch(err => {
  document.querySelector('#runtime').textContent = 'Python did not start. Try refreshing the page.';
  note(err.message, true);
});
