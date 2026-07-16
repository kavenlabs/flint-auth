import { createRequire } from "node:module";
var __create = Object.create;
var __getProtoOf = Object.getPrototypeOf;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toESMCache_node;
var __toESMCache_esm;
var __toESM = (mod, isNodeMode, target) => {
  var canCache = mod != null && typeof mod === "object";
  if (canCache) {
    var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
    var cached = cache.get(mod);
    if (cached)
      return cached;
  }
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  const to = isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
  for (let key of __getOwnPropNames(mod))
    if (!__hasOwnProp.call(to, key))
      __defProp(to, key, {
        get: __accessProp.bind(mod, key),
        enumerable: true
      });
  if (canCache)
    cache.set(mod, to);
  return to;
};
var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
var __require = /* @__PURE__ */ createRequire(import.meta.url);

// node_modules/@phc/format/index.js
var require_format = __commonJS((exports, module) => {
  var idRegex = /^[a-z0-9-]{1,32}$/;
  var nameRegex = /^[a-z0-9-]{1,32}$/;
  var valueRegex = /^[a-zA-Z0-9/+.-]+$/;
  var b64Regex = /^([a-zA-Z0-9/+.-]+|)$/;
  var decimalRegex = /^((-)?[1-9]\d*|0)$/;
  var versionRegex = /^v=(\d+)$/;
  function objToKeyVal(obj) {
    return objectKeys(obj).map((k) => [k, obj[k]].join("=")).join(",");
  }
  function keyValtoObj(str) {
    const obj = {};
    str.split(",").forEach((ps) => {
      const pss = ps.split("=");
      if (pss.length < 2) {
        throw new TypeError(`params must be in the format name=value`);
      }
      obj[pss.shift()] = pss.join("=");
    });
    return obj;
  }
  function objectKeys(object) {
    return Object.keys(object);
  }
  function objectValues(object) {
    if (typeof Object.values === "function")
      return Object.values(object);
    return objectKeys(object).map((k) => object[k]);
  }
  function serialize(opts) {
    const fields = [""];
    if (typeof opts !== "object" || opts === null) {
      throw new TypeError("opts must be an object");
    }
    if (typeof opts.id !== "string") {
      throw new TypeError("id must be a string");
    }
    if (!idRegex.test(opts.id)) {
      throw new TypeError(`id must satisfy ${idRegex}`);
    }
    fields.push(opts.id);
    if (typeof opts.version !== "undefined") {
      if (typeof opts.version !== "number" || opts.version < 0 || !Number.isInteger(opts.version)) {
        throw new TypeError("version must be a positive integer number");
      }
      fields.push(`v=${opts.version}`);
    }
    if (typeof opts.params !== "undefined") {
      if (typeof opts.params !== "object" || opts.params === null) {
        throw new TypeError("params must be an object");
      }
      const pk = objectKeys(opts.params);
      if (!pk.every((p) => nameRegex.test(p))) {
        throw new TypeError(`params names must satisfy ${nameRegex}`);
      }
      pk.forEach((k) => {
        if (typeof opts.params[k] === "number") {
          opts.params[k] = opts.params[k].toString();
        } else if (Buffer.isBuffer(opts.params[k])) {
          opts.params[k] = opts.params[k].toString("base64").split("=")[0];
        }
      });
      const pv = objectValues(opts.params);
      if (!pv.every((v) => typeof v === "string")) {
        throw new TypeError("params values must be strings");
      }
      if (!pv.every((v) => valueRegex.test(v))) {
        throw new TypeError(`params values must satisfy ${valueRegex}`);
      }
      const strpar = objToKeyVal(opts.params);
      fields.push(strpar);
    }
    if (typeof opts.salt !== "undefined") {
      if (!Buffer.isBuffer(opts.salt)) {
        throw new TypeError("salt must be a Buffer");
      }
      fields.push(opts.salt.toString("base64").split("=")[0]);
      if (typeof opts.hash !== "undefined") {
        if (!Buffer.isBuffer(opts.hash)) {
          throw new TypeError("hash must be a Buffer");
        }
        fields.push(opts.hash.toString("base64").split("=")[0]);
      }
    }
    const phcstr = fields.join("$");
    return phcstr;
  }
  function deserialize(phcstr) {
    if (typeof phcstr !== "string" || phcstr === "") {
      throw new TypeError("pchstr must be a non-empty string");
    }
    if (phcstr[0] !== "$") {
      throw new TypeError("pchstr must contain a $ as first char");
    }
    const fields = phcstr.split("$");
    fields.shift();
    let maxf = 5;
    if (!versionRegex.test(fields[1]))
      maxf--;
    if (fields.length > maxf) {
      throw new TypeError(`pchstr contains too many fileds: ${fields.length}/${maxf}`);
    }
    const id = fields.shift();
    if (!idRegex.test(id)) {
      throw new TypeError(`id must satisfy ${idRegex}`);
    }
    let version;
    if (versionRegex.test(fields[0])) {
      version = parseInt(fields.shift().match(versionRegex)[1], 10);
    }
    let hash;
    let salt;
    if (b64Regex.test(fields[fields.length - 1])) {
      if (fields.length > 1 && b64Regex.test(fields[fields.length - 2])) {
        hash = Buffer.from(fields.pop(), "base64");
        salt = Buffer.from(fields.pop(), "base64");
      } else {
        salt = Buffer.from(fields.pop(), "base64");
      }
    }
    let params;
    if (fields.length > 0) {
      const parstr = fields.pop();
      params = keyValtoObj(parstr);
      if (!objectKeys(params).every((p) => nameRegex.test(p))) {
        throw new TypeError(`params names must satisfy ${nameRegex}`);
      }
      const pv = objectValues(params);
      if (!pv.every((v) => valueRegex.test(v))) {
        throw new TypeError(`params values must satisfy ${valueRegex}`);
      }
      const pk = objectKeys(params);
      pk.forEach((k) => {
        params[k] = decimalRegex.test(params[k]) ? parseInt(params[k], 10) : params[k];
      });
    }
    if (fields.length > 0) {
      throw new TypeError(`pchstr contains unrecognized fileds: ${fields}`);
    }
    const phcobj = { id };
    if (version)
      phcobj.version = version;
    if (params)
      phcobj.params = params;
    if (salt)
      phcobj.salt = salt;
    if (hash)
      phcobj.hash = hash;
    return phcobj;
  }
  module.exports = {
    serialize,
    deserialize
  };
});

// node_modules/node-gyp-build/node-gyp-build.js
var require_node_gyp_build = __commonJS((exports, module) => {
  var fs = __require("fs");
  var path = __require("path");
  var os = __require("os");
  var runtimeRequire = typeof __webpack_require__ === "function" ? __non_webpack_require__ : __require;
  var vars = process.config && process.config.variables || {};
  var prebuildsOnly = !!process.env.PREBUILDS_ONLY;
  var abi = process.versions.modules;
  var runtime = isElectron() ? "electron" : isNwjs() ? "node-webkit" : "node";
  var arch = process.env.npm_config_arch || os.arch();
  var platform = process.env.npm_config_platform || os.platform();
  var libc = process.env.LIBC || (isAlpine(platform) ? "musl" : "glibc");
  var armv = process.env.ARM_VERSION || (arch === "arm64" ? "8" : vars.arm_version) || "";
  var uv = (process.versions.uv || "").split(".")[0];
  module.exports = load;
  function load(dir) {
    return runtimeRequire(load.resolve(dir));
  }
  load.resolve = load.path = function(dir) {
    dir = path.resolve(dir || ".");
    try {
      var name = runtimeRequire(path.join(dir, "package.json")).name.toUpperCase().replace(/-/g, "_");
      if (process.env[name + "_PREBUILD"])
        dir = process.env[name + "_PREBUILD"];
    } catch (err) {}
    if (!prebuildsOnly) {
      var release = getFirst(path.join(dir, "build/Release"), matchBuild);
      if (release)
        return release;
      var debug = getFirst(path.join(dir, "build/Debug"), matchBuild);
      if (debug)
        return debug;
    }
    var prebuild = resolve(dir);
    if (prebuild)
      return prebuild;
    var nearby = resolve(path.dirname(process.execPath));
    if (nearby)
      return nearby;
    var target = [
      "platform=" + platform,
      "arch=" + arch,
      "runtime=" + runtime,
      "abi=" + abi,
      "uv=" + uv,
      armv ? "armv=" + armv : "",
      "libc=" + libc,
      "node=" + process.versions.node,
      process.versions.electron ? "electron=" + process.versions.electron : "",
      typeof __webpack_require__ === "function" ? "webpack=true" : ""
    ].filter(Boolean).join(" ");
    throw new Error("No native build was found for " + target + `
    loaded from: ` + dir + `
`);
    function resolve(dir2) {
      var tuples = readdirSync(path.join(dir2, "prebuilds")).map(parseTuple);
      var tuple = tuples.filter(matchTuple(platform, arch)).sort(compareTuples)[0];
      if (!tuple)
        return;
      var prebuilds = path.join(dir2, "prebuilds", tuple.name);
      var parsed = readdirSync(prebuilds).map(parseTags);
      var candidates = parsed.filter(matchTags(runtime, abi));
      var winner = candidates.sort(compareTags(runtime))[0];
      if (winner)
        return path.join(prebuilds, winner.file);
    }
  };
  function readdirSync(dir) {
    try {
      return fs.readdirSync(dir);
    } catch (err) {
      return [];
    }
  }
  function getFirst(dir, filter) {
    var files = readdirSync(dir).filter(filter);
    return files[0] && path.join(dir, files[0]);
  }
  function matchBuild(name) {
    return /\.node$/.test(name);
  }
  function parseTuple(name) {
    var arr = name.split("-");
    if (arr.length !== 2)
      return;
    var platform2 = arr[0];
    var architectures = arr[1].split("+");
    if (!platform2)
      return;
    if (!architectures.length)
      return;
    if (!architectures.every(Boolean))
      return;
    return { name, platform: platform2, architectures };
  }
  function matchTuple(platform2, arch2) {
    return function(tuple) {
      if (tuple == null)
        return false;
      if (tuple.platform !== platform2)
        return false;
      return tuple.architectures.includes(arch2);
    };
  }
  function compareTuples(a, b) {
    return a.architectures.length - b.architectures.length;
  }
  function parseTags(file) {
    var arr = file.split(".");
    var extension = arr.pop();
    var tags = { file, specificity: 0 };
    if (extension !== "node")
      return;
    for (var i = 0;i < arr.length; i++) {
      var tag = arr[i];
      if (tag === "node" || tag === "electron" || tag === "node-webkit") {
        tags.runtime = tag;
      } else if (tag === "napi") {
        tags.napi = true;
      } else if (tag.slice(0, 3) === "abi") {
        tags.abi = tag.slice(3);
      } else if (tag.slice(0, 2) === "uv") {
        tags.uv = tag.slice(2);
      } else if (tag.slice(0, 4) === "armv") {
        tags.armv = tag.slice(4);
      } else if (tag === "glibc" || tag === "musl") {
        tags.libc = tag;
      } else {
        continue;
      }
      tags.specificity++;
    }
    return tags;
  }
  function matchTags(runtime2, abi2) {
    return function(tags) {
      if (tags == null)
        return false;
      if (tags.runtime && tags.runtime !== runtime2 && !runtimeAgnostic(tags))
        return false;
      if (tags.abi && tags.abi !== abi2 && !tags.napi)
        return false;
      if (tags.uv && tags.uv !== uv)
        return false;
      if (tags.armv && tags.armv !== armv)
        return false;
      if (tags.libc && tags.libc !== libc)
        return false;
      return true;
    };
  }
  function runtimeAgnostic(tags) {
    return tags.runtime === "node" && tags.napi;
  }
  function compareTags(runtime2) {
    return function(a, b) {
      if (a.runtime !== b.runtime) {
        return a.runtime === runtime2 ? -1 : 1;
      } else if (a.abi !== b.abi) {
        return a.abi ? -1 : 1;
      } else if (a.specificity !== b.specificity) {
        return a.specificity > b.specificity ? -1 : 1;
      } else {
        return 0;
      }
    };
  }
  function isNwjs() {
    return !!(process.versions && process.versions.nw);
  }
  function isElectron() {
    if (process.versions && process.versions.electron)
      return true;
    if (process.env.ELECTRON_RUN_AS_NODE)
      return true;
    return typeof window !== "undefined" && window.process && window.process.type === "renderer";
  }
  function isAlpine(platform2) {
    return platform2 === "linux" && fs.existsSync("/etc/alpine-release");
  }
  load.parseTags = parseTags;
  load.matchTags = matchTags;
  load.compareTags = compareTags;
  load.parseTuple = parseTuple;
  load.matchTuple = matchTuple;
  load.compareTuples = compareTuples;
});

// node_modules/node-gyp-build/index.js
var require_node_gyp_build2 = __commonJS((exports, module) => {
  var runtimeRequire = typeof __webpack_require__ === "function" ? __non_webpack_require__ : __require;
  if (typeof runtimeRequire.addon === "function") {
    module.exports = runtimeRequire.addon.bind(runtimeRequire);
  } else {
    module.exports = require_node_gyp_build();
  }
});

// node_modules/argon2/argon2.cjs
var require_argon2 = __commonJS((exports, module) => {
  var __dirname = "/home/dhamivibez/projects/flint-auth/node_modules/argon2";
  var { randomBytes, timingSafeEqual } = __require("node:crypto");
  var { promisify } = __require("node:util");
  var { deserialize, serialize } = require_format();
  var gypBuild = require_node_gyp_build2();
  var { hash: bindingsHash } = gypBuild(__dirname);
  var generateSalt = promisify(randomBytes);
  var argon2d = 0;
  var argon2i = 1;
  var argon2id = 2;
  exports.argon2d = argon2d;
  exports.argon2i = argon2i;
  exports.argon2id = argon2id;
  var types = Object.freeze({ argon2d, argon2i, argon2id });
  var names = Object.freeze({
    [types.argon2d]: "argon2d",
    [types.argon2i]: "argon2i",
    [types.argon2id]: "argon2id"
  });
  var defaults = {
    hashLength: 32,
    timeCost: 3,
    memoryCost: 1 << 16,
    parallelism: 4,
    type: argon2id,
    version: 19
  };
  async function hash(password, options) {
    let { raw, salt, ...rest } = { ...defaults, ...options };
    if (rest.hashLength > 2 ** 32 - 1) {
      throw new RangeError("Hash length is too large");
    }
    if (rest.memoryCost > 2 ** 32 - 1) {
      throw new RangeError("Memory cost is too large");
    }
    if (rest.timeCost > 2 ** 32 - 1) {
      throw new RangeError("Time cost is too large");
    }
    if (rest.parallelism > 2 ** 24 - 1) {
      throw new RangeError("Parallelism is too large");
    }
    salt = salt ?? await generateSalt(16);
    const {
      hashLength,
      secret = Buffer.alloc(0),
      type,
      version,
      memoryCost: m,
      timeCost: t,
      parallelism: p,
      associatedData: data = Buffer.alloc(0)
    } = rest;
    const hash2 = await bindingsHash({
      password: Buffer.from(password),
      salt,
      secret,
      data,
      hashLength,
      m,
      t,
      p,
      version,
      type
    });
    if (raw) {
      return hash2;
    }
    return serialize({
      id: names[type],
      version,
      params: { m, t, p, ...data.byteLength > 0 ? { data } : {} },
      salt,
      hash: hash2
    });
  }
  exports.hash = hash;
  function needsRehash(digest, options = {}) {
    const { memoryCost, timeCost, parallelism, version } = {
      ...defaults,
      ...options
    };
    const {
      version: v,
      params: { m, t, p }
    } = deserialize(digest);
    return +v !== +version || +m !== +memoryCost || +t !== +timeCost || +p !== +parallelism;
  }
  exports.needsRehash = needsRehash;
  async function verify(digest, password, options = {}) {
    const { id, ...rest } = deserialize(digest);
    if (!(id in types)) {
      return false;
    }
    const {
      version = 16,
      params: { m, t, p, data = "" },
      salt,
      hash: hash2
    } = rest;
    const { secret = Buffer.alloc(0) } = options;
    return timingSafeEqual(await bindingsHash({
      password: Buffer.from(password),
      salt,
      secret,
      data: Buffer.from(data, "base64"),
      hashLength: hash2.byteLength,
      m: +m,
      t: +t,
      p: +p,
      version: +version,
      type: types[id]
    }), hash2);
  }
  exports.verify = verify;
});

// ../flint-orm/dist/src/index.js
function isColumnDef(value) {
  return value !== null && typeof value === "object" && "__internal" in value;
}
function eq(left, valueOrColumn) {
  if (isColumnDef(valueOrColumn)) {
    return { type: "eqColumn", left, right: valueOrColumn };
  }
  return { type: "eq", column: left, value: valueOrColumn };
}
function and(...conditions) {
  return { type: "and", conditions };
}
function compileCondition(cond, params) {
  switch (cond.type) {
    case "eq":
      params.push(cond.column.__internal.encode(cond.value));
      return `${cond.column.name} = ?`;
    case "eqColumn": {
      const leftName = cond.left.__internal.tableName ? `${cond.left.__internal.tableName}.${cond.left.name}` : cond.left.name;
      const rightName = cond.right.__internal.tableName ? `${cond.right.__internal.tableName}.${cond.right.name}` : cond.right.name;
      return `${leftName} = ${rightName}`;
    }
    case "in": {
      const encoded = cond.values.map((v) => cond.column.__internal.encode(v));
      params.push(...encoded);
      const placeholders = encoded.map(() => "?").join(", ");
      return `${cond.column.name} IN (${placeholders})`;
    }
    case "notIn": {
      const encoded = cond.values.map((v) => cond.column.__internal.encode(v));
      params.push(...encoded);
      const placeholders = encoded.map(() => "?").join(", ");
      return `${cond.column.name} NOT IN (${placeholders})`;
    }
    case "isNull":
      return `${cond.column.name} IS NULL`;
    case "isNotNull":
      return `${cond.column.name} IS NOT NULL`;
    case "like":
      params.push(cond.pattern);
      return `${cond.column.name} LIKE ?`;
    case "glob":
      params.push(cond.pattern);
      return `${cond.column.name} GLOB ?`;
    case "between":
      params.push(cond.column.__internal.encode(cond.low));
      params.push(cond.column.__internal.encode(cond.high));
      return `${cond.column.name} BETWEEN ? AND ?`;
    case "gt":
      params.push(cond.column.__internal.encode(cond.value));
      return `${cond.column.name} > ?`;
    case "gte":
      params.push(cond.column.__internal.encode(cond.value));
      return `${cond.column.name} >= ?`;
    case "lt":
      params.push(cond.column.__internal.encode(cond.value));
      return `${cond.column.name} < ?`;
    case "lte":
      params.push(cond.column.__internal.encode(cond.value));
      return `${cond.column.name} <= ?`;
    case "neq":
      params.push(cond.column.__internal.encode(cond.value));
      return `${cond.column.name} != ?`;
    case "and":
      return cond.conditions.map((c) => compileCondition(c, params)).join(" AND ");
    case "or":
      return `(${cond.conditions.map((c) => compileCondition(c, params)).join(" OR ")})`;
  }
}
function compileConditions(conditions, params) {
  if (conditions.length === 0)
    return "1=1";
  return conditions.map((c) => compileCondition(c, params)).join(" AND ");
}

class FlintError extends Error {
  constructor(message) {
    super(message);
    this.name = "FlintError";
  }
}

class FlintValidationError extends FlintError {
  constructor(message) {
    super(message);
    this.name = "FlintValidationError";
  }
}

class FlintQueryError extends FlintError {
  originalError;
  constructor(message, originalError) {
    super(message);
    this.name = "FlintQueryError";
    this.originalError = originalError;
  }
}
function getCol(tbl, key) {
  const col = tbl[key];
  if (!col)
    throw new FlintValidationError(`Column "${key}" not found in table`);
  return col;
}
function columnEntries(tbl) {
  return Object.entries(tbl).filter(([k]) => k !== "_" && k !== "__indexes");
}
function decodeRow(raw, tbl) {
  const out = {};
  for (const [key, col] of columnEntries(tbl)) {
    out[key] = col.__internal.decode(raw[col.name]);
  }
  return out;
}
function decodeSelectedRow(raw, tbl, keys) {
  const out = {};
  for (const key of keys) {
    const col = getCol(tbl, key);
    out[key] = col.__internal.decode(raw[col.name]);
  }
  return out;
}
function findPKKey(tbl) {
  for (const [key, col] of columnEntries(tbl)) {
    if (col.__internal.isPrimaryKey)
      return key;
  }
  throw new FlintValidationError("Table has no primary key column");
}
function resolveForeignKeyCondition(parent, parentName, child, childName) {
  for (const [, col] of columnEntries(child)) {
    if (col.__internal.referencesTable === parentName && col.__internal.referencesColumn) {
      const parentCol = getCol(parent, col.__internal.referencesColumn);
      if (parentCol) {
        return eq(parentCol, col);
      }
    }
  }
  throw new FlintValidationError(`No foreign key reference found from "${childName}" to "${parentName}". Use .references() on the child table or provide an explicit condition.`);
}
function extractColumns(cond) {
  switch (cond.type) {
    case "eq":
      return [cond.column];
    case "eqColumn":
      return [cond.left, cond.right];
    case "in":
    case "notIn":
    case "isNull":
    case "isNotNull":
    case "like":
    case "glob":
    case "between":
      return [cond.column];
    case "and":
    case "or":
      return cond.conditions.flatMap(extractColumns);
    default:
      return [];
  }
}
function validateColumnOwnership(conditions, allowedTables, context) {
  const allowedColumns = new Set(allowedTables.flatMap((t) => columnEntries(t).map(([, c]) => c)));
  for (const cond of conditions) {
    const cols = extractColumns(cond);
    for (const col of cols) {
      if (!allowedColumns.has(col)) {
        throw new FlintValidationError(`Column "${col.name}" does not belong to ${context}. ` + `Check that you're using a column from the queried table, not a different table.`);
      }
    }
  }
}
function resolveColumns(table, selectedColumns, prefix) {
  if (selectedColumns) {
    return selectedColumns.map((k) => {
      const name = getCol(table, k).name;
      return prefix ? `${prefix}.${name}` : name;
    }).join(", ");
  }
  const entries = columnEntries(table);
  return entries.map(([, c]) => prefix ? `${prefix}.${c.name}` : c.name).join(", ");
}

class SelectFromBuilder {
  #executor;
  #conditions;
  constructor(executor, conditions = []) {
    this.#executor = executor;
    this.#conditions = conditions;
  }
  from(table) {
    return new SelectBuilder(this.#executor, table._.name, table, this.#conditions);
  }
}

class SelectBuilder {
  #executor;
  #tableName;
  #table;
  #conditions;
  #selectedColumns;
  #orderByClauses;
  #limitValue;
  #offsetValue;
  #distinct;
  constructor(executor, tableName, table, conditions = [], selectedColumns = null, orderByClauses = [], limitValue = null, offsetValue = null, distinct = false) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
    this.#conditions = conditions;
    this.#selectedColumns = selectedColumns;
    this.#orderByClauses = orderByClauses;
    this.#limitValue = limitValue;
    this.#offsetValue = offsetValue;
    this.#distinct = distinct;
  }
  where(condition) {
    return new SelectBuilder(this.#executor, this.#tableName, this.#table, [...this.#conditions, condition], this.#selectedColumns, this.#orderByClauses, this.#limitValue, this.#offsetValue, this.#distinct);
  }
  columns(keys) {
    return new NarrowedSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, keys, this.#orderByClauses, this.#limitValue, this.#offsetValue, this.#distinct);
  }
  single() {
    return new SingleSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, this.#offsetValue, this.#distinct);
  }
  distinct() {
    return new SelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, this.#limitValue, this.#offsetValue, true);
  }
  orderBy(key, direction = "asc") {
    const column = getCol(this.#table, key);
    return new SelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, [...this.#orderByClauses, { column, direction }], this.#limitValue, this.#offsetValue, this.#distinct);
  }
  limit(n) {
    return new SelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, n, this.#offsetValue, this.#distinct);
  }
  offset(n) {
    return new SelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, this.#limitValue, n, this.#distinct);
  }
  toSQL() {
    validateColumnOwnership(this.#conditions, [this.#table], `SELECT from "${this.#tableName}"`);
    const cols = resolveColumns(this.#table, this.#selectedColumns);
    const params = [];
    const distinct = this.#distinct ? "DISTINCT " : "";
    let sql = `SELECT ${distinct}${cols} FROM ${this.#tableName}`;
    const where = compileConditions(this.#conditions, params);
    if (where !== "1=1")
      sql += ` WHERE ${where}`;
    if (this.#orderByClauses.length > 0) {
      const orderClauses = this.#orderByClauses.map((o) => `${o.column.name} ${o.direction.toUpperCase()}`).join(", ");
      sql += ` ORDER BY ${orderClauses}`;
    }
    if (this.#limitValue !== null)
      sql += ` LIMIT ${this.#limitValue}`;
    if (this.#offsetValue !== null)
      sql += ` OFFSET ${this.#offsetValue}`;
    return { sql, params };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      const rows = await this.#executor.all(sql, params);
      const records = rows;
      if (this.#selectedColumns) {
        return records.map((r) => decodeSelectedRow(r, this.#table, this.#selectedColumns));
      }
      return records.map((r) => decodeRow(r, this.#table));
    } catch (e) {
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
}

class NarrowedSelectBuilder {
  #executor;
  #tableName;
  #table;
  #conditions;
  #selectedColumns;
  #orderByClauses;
  #limitValue;
  #offsetValue;
  #distinct;
  constructor(executor, tableName, table, conditions, selectedColumns, orderByClauses, limitValue, offsetValue, distinct) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
    this.#conditions = conditions;
    this.#selectedColumns = selectedColumns;
    this.#orderByClauses = orderByClauses;
    this.#limitValue = limitValue;
    this.#offsetValue = offsetValue;
    this.#distinct = distinct;
  }
  where(condition) {
    return new NarrowedSelectBuilder(this.#executor, this.#tableName, this.#table, [...this.#conditions, condition], this.#selectedColumns, this.#orderByClauses, this.#limitValue, this.#offsetValue, this.#distinct);
  }
  distinct() {
    return new NarrowedSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, this.#limitValue, this.#offsetValue, true);
  }
  single() {
    return new NarrowedSingleSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, this.#offsetValue, this.#distinct);
  }
  orderBy(key, direction = "asc") {
    const column = getCol(this.#table, key);
    return new NarrowedSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, [...this.#orderByClauses, { column, direction }], this.#limitValue, this.#offsetValue, this.#distinct);
  }
  limit(n) {
    return new NarrowedSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, n, this.#offsetValue, this.#distinct);
  }
  offset(n) {
    return new NarrowedSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, this.#limitValue, n, this.#distinct);
  }
  toSQL() {
    validateColumnOwnership(this.#conditions, [this.#table], `SELECT from "${this.#tableName}"`);
    const cols = resolveColumns(this.#table, this.#selectedColumns);
    const params = [];
    const distinct = this.#distinct ? "DISTINCT " : "";
    let sql = `SELECT ${distinct}${cols} FROM ${this.#tableName}`;
    const where = compileConditions(this.#conditions, params);
    if (where !== "1=1")
      sql += ` WHERE ${where}`;
    if (this.#orderByClauses.length > 0) {
      const orderClauses = this.#orderByClauses.map((o) => `${o.column.name} ${o.direction.toUpperCase()}`).join(", ");
      sql += ` ORDER BY ${orderClauses}`;
    }
    if (this.#limitValue !== null)
      sql += ` LIMIT ${this.#limitValue}`;
    if (this.#offsetValue !== null)
      sql += ` OFFSET ${this.#offsetValue}`;
    return { sql, params };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      const rows = await this.#executor.all(sql, params);
      return rows.map((r) => decodeSelectedRow(r, this.#table, this.#selectedColumns));
    } catch (e) {
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
}

class SingleSelectBuilder {
  #executor;
  #tableName;
  #table;
  #conditions;
  #selectedColumns;
  #orderByClauses;
  #offsetValue;
  #distinct;
  constructor(executor, tableName, table, conditions, selectedColumns = null, orderByClauses = [], offsetValue = null, distinct = false) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
    this.#conditions = conditions;
    this.#selectedColumns = selectedColumns;
    this.#orderByClauses = orderByClauses;
    this.#offsetValue = offsetValue;
    this.#distinct = distinct;
  }
  where(condition) {
    return new SingleSelectBuilder(this.#executor, this.#tableName, this.#table, [...this.#conditions, condition], this.#selectedColumns, this.#orderByClauses, this.#offsetValue, this.#distinct);
  }
  orderBy(key, direction = "asc") {
    const column = getCol(this.#table, key);
    return new SingleSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, [...this.#orderByClauses, { column, direction }], this.#offsetValue, this.#distinct);
  }
  offset(n) {
    return new SingleSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, n, this.#distinct);
  }
  toSQL() {
    validateColumnOwnership(this.#conditions, [this.#table], `SELECT from "${this.#tableName}"`);
    const cols = resolveColumns(this.#table, this.#selectedColumns);
    const params = [];
    const distinct = this.#distinct ? "DISTINCT " : "";
    let sql = `SELECT ${distinct}${cols} FROM ${this.#tableName}`;
    const where = compileConditions(this.#conditions, params);
    if (where !== "1=1")
      sql += ` WHERE ${where}`;
    if (this.#orderByClauses.length > 0) {
      const orderClauses = this.#orderByClauses.map((o) => `${o.column.name} ${o.direction.toUpperCase()}`).join(", ");
      sql += ` ORDER BY ${orderClauses}`;
    }
    sql += " LIMIT 1";
    if (this.#offsetValue !== null)
      sql += ` OFFSET ${this.#offsetValue}`;
    return { sql, params };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      const row = await this.#executor.get(sql, params);
      if (!row)
        return null;
      const record = row;
      if (this.#selectedColumns) {
        return decodeSelectedRow(record, this.#table, this.#selectedColumns);
      }
      return decodeRow(record, this.#table);
    } catch (e) {
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
}

class NarrowedSingleSelectBuilder {
  #executor;
  #tableName;
  #table;
  #conditions;
  #selectedColumns;
  #orderByClauses;
  #offsetValue;
  #distinct;
  constructor(executor, tableName, table, conditions, selectedColumns, orderByClauses, offsetValue, distinct) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
    this.#conditions = conditions;
    this.#selectedColumns = selectedColumns;
    this.#orderByClauses = orderByClauses;
    this.#offsetValue = offsetValue;
    this.#distinct = distinct;
  }
  where(condition) {
    return new NarrowedSingleSelectBuilder(this.#executor, this.#tableName, this.#table, [...this.#conditions, condition], this.#selectedColumns, this.#orderByClauses, this.#offsetValue, this.#distinct);
  }
  orderBy(key, direction = "asc") {
    const column = getCol(this.#table, key);
    return new NarrowedSingleSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, [...this.#orderByClauses, { column, direction }], this.#offsetValue, this.#distinct);
  }
  offset(n) {
    return new NarrowedSingleSelectBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, this.#selectedColumns, this.#orderByClauses, n, this.#distinct);
  }
  toSQL() {
    validateColumnOwnership(this.#conditions, [this.#table], `SELECT from "${this.#tableName}"`);
    const cols = resolveColumns(this.#table, this.#selectedColumns);
    const params = [];
    const distinct = this.#distinct ? "DISTINCT " : "";
    let sql = `SELECT ${distinct}${cols} FROM ${this.#tableName}`;
    const where = compileConditions(this.#conditions, params);
    if (where !== "1=1")
      sql += ` WHERE ${where}`;
    if (this.#orderByClauses.length > 0) {
      const orderClauses = this.#orderByClauses.map((o) => `${o.column.name} ${o.direction.toUpperCase()}`).join(", ");
      sql += ` ORDER BY ${orderClauses}`;
    }
    sql += " LIMIT 1";
    if (this.#offsetValue !== null)
      sql += ` OFFSET ${this.#offsetValue}`;
    return { sql, params };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      const row = await this.#executor.get(sql, params);
      if (!row)
        return null;
      return decodeSelectedRow(row, this.#table, this.#selectedColumns);
    } catch (e) {
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
}

class JoinStage1 {
  #executor;
  #parent;
  #parentName;
  #joinType;
  constructor(executor, parent, parentName, joinType) {
    this.#executor = executor;
    this.#parent = parent;
    this.#parentName = parentName;
    this.#joinType = joinType;
  }
  on(child, condition) {
    const childName = child._.name;
    const resolvedCondition = condition ?? resolveForeignKeyCondition(this.#parent, this.#parentName, child, childName);
    return new JoinBuilderImpl(this.#executor, this.#parent, this.#parentName, [{ table: child, name: childName, condition: resolvedCondition }], this.#joinType);
  }
}

class JoinBuilderImpl {
  #executor;
  #parent;
  #parentName;
  #joins;
  #joinType;
  #conditions;
  #selectedColumns;
  #orderByClauses;
  #limitValue;
  #offsetValue;
  constructor(executor, parent, parentName, joins, joinType, conditions = [], selectedColumns = null, orderByClauses = [], limitValue = null, offsetValue = null) {
    this.#executor = executor;
    this.#parent = parent;
    this.#parentName = parentName;
    this.#joins = joins;
    this.#joinType = joinType;
    this.#conditions = conditions;
    this.#selectedColumns = selectedColumns;
    this.#orderByClauses = orderByClauses;
    this.#limitValue = limitValue;
    this.#offsetValue = offsetValue;
  }
  on(child, condition) {
    const childName = child._.name;
    const resolvedCondition = condition ?? resolveForeignKeyCondition(this.#parent, this.#parentName, child, childName);
    return new JoinBuilderImpl(this.#executor, this.#parent, this.#parentName, [...this.#joins, { table: child, name: childName, condition: resolvedCondition }], this.#joinType, this.#conditions, this.#selectedColumns);
  }
  where(condition) {
    return new JoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, [...this.#conditions, condition], this.#selectedColumns);
  }
  columns(keys) {
    return new JoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, this.#conditions, keys, this.#orderByClauses, this.#limitValue, this.#offsetValue);
  }
  orderBy(key, direction = "asc") {
    const column = getCol(this.#parent, key);
    return new JoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, this.#conditions, this.#selectedColumns, [...this.#orderByClauses, { column, direction }], this.#limitValue, this.#offsetValue);
  }
  limit(n) {
    return new JoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, this.#conditions, this.#selectedColumns, this.#orderByClauses, n, this.#offsetValue);
  }
  offset(n) {
    return new JoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, this.#conditions, this.#selectedColumns, this.#orderByClauses, this.#limitValue, n);
  }
  single() {
    return new SingleJoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, this.#conditions, this.#selectedColumns, this.#orderByClauses, this.#offsetValue);
  }
  toSQL() {
    const allowedTables = [this.#parent, ...this.#joins.map((j) => j.table)];
    validateColumnOwnership(this.#conditions, allowedTables, `SELECT from "${this.#parentName}"`);
    const parentCols = resolveColumns(this.#parent, this.#selectedColumns, this.#parentName);
    const childCols = [];
    for (const join of this.#joins) {
      const entries = columnEntries(join.table);
      for (const [, c] of entries) {
        childCols.push(`${join.name}.${c.name} AS ${join.name}_${c.name}`);
      }
    }
    const joinKeyword = this.#joinType === "left" ? "LEFT JOIN" : "INNER JOIN";
    const joinClauses = [];
    const joinParams = [];
    for (const join of this.#joins) {
      const joinOn = compileConditions([join.condition], joinParams);
      joinClauses.push(`${joinKeyword} ${join.name} ON ${joinOn}`);
    }
    const whereParams = [];
    const where = compileConditions(this.#conditions, whereParams);
    let sql = `SELECT ${parentCols}${childCols.length ? ", " + childCols.join(", ") : ""} FROM ${this.#parentName} ${joinClauses.join(" ")}`;
    if (where !== "1=1")
      sql += ` WHERE ${where}`;
    if (this.#orderByClauses.length > 0) {
      const orderClauses = this.#orderByClauses.map((o) => `${o.column.name} ${o.direction.toUpperCase()}`).join(", ");
      sql += ` ORDER BY ${orderClauses}`;
    }
    if (this.#limitValue !== null)
      sql += ` LIMIT ${this.#limitValue}`;
    if (this.#offsetValue !== null)
      sql += ` OFFSET ${this.#offsetValue}`;
    return { sql, params: [...joinParams, ...whereParams] };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      const rows = await this.#executor.all(sql, params);
      return this.#decodeJoinRows(rows);
    } catch (e) {
      if (e instanceof FlintQueryError)
        throw e;
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
  #decodeJoinRows(rows) {
    const parentEntries = columnEntries(this.#parent);
    const pkKey = findPKKey(this.#parent);
    const pkColName = getCol(this.#parent, pkKey).name;
    const childEntryMaps = [];
    for (const j of this.#joins) {
      childEntryMaps.push({
        name: j.name,
        entries: columnEntries(j.table),
        table: j.table
      });
    }
    const grouped = new Map;
    for (const row of rows) {
      const pk = row[pkColName];
      if (!grouped.has(pk)) {
        const parentRow = {};
        for (const [key, col] of parentEntries) {
          parentRow[key] = row[col.name];
        }
        grouped.set(pk, {
          parent: parentRow,
          children: childEntryMaps.map(() => [])
        });
      }
      const group = grouped.get(pk);
      childEntryMaps.forEach((childMap, i) => {
        const childRow = {};
        let hasNonNullChild = false;
        for (const [key, col] of childMap.entries) {
          const val = row[`${childMap.name}_${col.name}`];
          childRow[key] = val;
          if (val != null)
            hasNonNullChild = true;
        }
        if (this.#joinType === "left" && !hasNonNullChild)
          return;
        group.children[i].push(childRow);
      });
    }
    const result = [];
    for (const { parent, children } of grouped.values()) {
      const decodedParent = this.#selectedColumns ? decodeSelectedRow(parent, this.#parent, this.#selectedColumns) : decodeRow(parent, this.#parent);
      const nested = { ...decodedParent };
      childEntryMaps.forEach((childMap, i) => {
        nested[childMap.name] = children[i].map((c) => decodeRow(c, childMap.table));
      });
      result.push(nested);
    }
    return result;
  }
}

class SingleJoinBuilderImpl {
  #executor;
  #parent;
  #parentName;
  #joins;
  #joinType;
  #conditions;
  #selectedColumns;
  #orderByClauses;
  #offsetValue;
  constructor(executor, parent, parentName, joins, joinType, conditions, selectedColumns = null, orderByClauses = [], offsetValue = null) {
    this.#executor = executor;
    this.#parent = parent;
    this.#parentName = parentName;
    this.#joins = joins;
    this.#joinType = joinType;
    this.#conditions = conditions;
    this.#selectedColumns = selectedColumns;
    this.#orderByClauses = orderByClauses;
    this.#offsetValue = offsetValue;
  }
  where(condition) {
    return new SingleJoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, [...this.#conditions, condition], this.#selectedColumns, this.#orderByClauses, this.#offsetValue);
  }
  orderBy(key, direction = "asc") {
    const column = getCol(this.#parent, key);
    return new SingleJoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, this.#conditions, this.#selectedColumns, [...this.#orderByClauses, { column, direction }], this.#offsetValue);
  }
  offset(n) {
    return new SingleJoinBuilderImpl(this.#executor, this.#parent, this.#parentName, this.#joins, this.#joinType, this.#conditions, this.#selectedColumns, this.#orderByClauses, n);
  }
  toSQL() {
    const allowedTables = [this.#parent, ...this.#joins.map((j) => j.table)];
    validateColumnOwnership(this.#conditions, allowedTables, `SELECT from "${this.#parentName}"`);
    const parentCols = resolveColumns(this.#parent, this.#selectedColumns, this.#parentName);
    const childCols = [];
    for (const join of this.#joins) {
      const entries = columnEntries(join.table);
      for (const [, c] of entries) {
        childCols.push(`${join.name}.${c.name} AS ${join.name}_${c.name}`);
      }
    }
    const joinKeyword = this.#joinType === "left" ? "LEFT JOIN" : "INNER JOIN";
    const joinClauses = [];
    const joinParams = [];
    for (const join of this.#joins) {
      const joinOn = compileConditions([join.condition], joinParams);
      joinClauses.push(`${joinKeyword} ${join.name} ON ${joinOn}`);
    }
    const whereParams = [];
    const where = compileConditions(this.#conditions, whereParams);
    let sql = `SELECT ${parentCols}${childCols.length ? ", " + childCols.join(", ") : ""} FROM ${this.#parentName} ${joinClauses.join(" ")}`;
    if (where !== "1=1")
      sql += ` WHERE ${where}`;
    if (this.#orderByClauses.length > 0) {
      const orderClauses = this.#orderByClauses.map((o) => `${o.column.name} ${o.direction.toUpperCase()}`).join(", ");
      sql += ` ORDER BY ${orderClauses}`;
    }
    sql += " LIMIT 1";
    if (this.#offsetValue !== null)
      sql += ` OFFSET ${this.#offsetValue}`;
    return { sql, params: [...joinParams, ...whereParams] };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      const rows = await this.#executor.all(sql, params);
      const records = rows;
      if (records.length === 0)
        return null;
      return this.#decodeJoinRow(records);
    } catch (e) {
      if (e instanceof FlintQueryError)
        throw e;
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
  #decodeJoinRow(rows) {
    const parentEntries = columnEntries(this.#parent);
    const pkKey = findPKKey(this.#parent);
    const pkColName = getCol(this.#parent, pkKey).name;
    const childEntryMaps = [];
    for (const j of this.#joins) {
      childEntryMaps.push({
        name: j.name,
        entries: columnEntries(j.table),
        table: j.table
      });
    }
    const grouped = new Map;
    for (const r of rows) {
      const pk = r[pkColName];
      if (!grouped.has(pk)) {
        const parentRow = {};
        for (const [key, col] of parentEntries) {
          parentRow[key] = r[col.name];
        }
        grouped.set(pk, {
          parent: parentRow,
          children: childEntryMaps.map(() => [])
        });
      }
      const group = grouped.get(pk);
      childEntryMaps.forEach((childMap, i) => {
        const childRow = {};
        let hasNonNullChild = false;
        for (const [key, col] of childMap.entries) {
          const val = r[`${childMap.name}_${col.name}`];
          childRow[key] = val;
          if (val != null)
            hasNonNullChild = true;
        }
        if (this.#joinType === "left" && !hasNonNullChild)
          return;
        group.children[i].push(childRow);
      });
    }
    const first = grouped.values().next().value;
    if (!first)
      return null;
    const decodedParent = this.#selectedColumns ? decodeSelectedRow(first.parent, this.#parent, this.#selectedColumns) : decodeRow(first.parent, this.#parent);
    const nested = { ...decodedParent };
    childEntryMaps.forEach((childMap, i) => {
      nested[childMap.name] = first.children[i].map((c) => decodeRow(c, childMap.table));
    });
    return nested;
  }
}

class InsertValuesBuilder {
  #executor;
  #tableName;
  #table;
  constructor(executor, tableName, table) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
  }
  values(rowOrRows) {
    return new InsertBuilder(this.#executor, this.#tableName, this.#table, rowOrRows);
  }
}

class InsertBuilder {
  #executor;
  #tableName;
  #table;
  #rows;
  #returning;
  #onConflict;
  constructor(executor, tableName, table, rowOrRows, returning = false, onConflict) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
    this.#rows = Array.isArray(rowOrRows) ? rowOrRows : [rowOrRows];
    this.#returning = returning;
    this.#onConflict = onConflict;
  }
  returning(keys) {
    return new InsertBuilder(this.#executor, this.#tableName, this.#table, this.#rows, keys ?? true, this.#onConflict);
  }
  onConflictDoNothing() {
    return new InsertBuilder(this.#executor, this.#tableName, this.#table, this.#rows, this.#returning, { mode: "nothing" });
  }
  onConflictDoUpdate(options) {
    return new InsertBuilder(this.#executor, this.#tableName, this.#table, this.#rows, this.#returning, {
      mode: "update",
      target: options.target,
      set: options.set
    });
  }
  toSQL() {
    const entries = columnEntries(this.#table);
    const inserts = [];
    for (const [key, c] of entries) {
      const allUndefined = this.#rows.every((row) => row[key] === undefined);
      if (allUndefined && (c.__internal.hasDefault || c.__internal.isAutoIncrement)) {
        continue;
      }
      inserts.push([key, c]);
    }
    if (inserts.length === 0) {
      const allDefault = entries.filter(([, c]) => c.__internal.hasDefault || c.__internal.isAutoIncrement || c.__internal.hasDefaultNow);
      const names2 = allDefault.map(([, c]) => c.name).join(", ");
      const placeholders = allDefault.map(() => "DEFAULT").join(", ");
      return {
        sql: `INSERT INTO ${this.#tableName} (${names2}) VALUES (${placeholders})`,
        params: []
      };
    }
    const names = inserts.map(([, c]) => c.name).join(", ");
    const placeholderRow = inserts.map(() => "?").join(", ");
    const allPlaceholders = this.#rows.map(() => `(${placeholderRow})`).join(", ");
    const params = [];
    for (const row of this.#rows) {
      for (const [key, c] of inserts) {
        const value = row[key];
        if (value === undefined && c.__internal.hasDefaultNow) {
          params.push(c.__internal.encode(new Date));
        } else {
          params.push(c.__internal.encode(value));
        }
      }
    }
    let sql = `INSERT INTO ${this.#tableName} (${names}) VALUES ${allPlaceholders}`;
    if (this.#onConflict) {
      if (this.#onConflict.mode === "nothing") {
        sql += " ON CONFLICT DO NOTHING";
      } else {
        const target = this.#onConflict.target;
        const targetCols = Array.isArray(target) ? target : [target];
        const targetNames = targetCols.map((c) => c.name).join(", ");
        const setEntries = Object.entries(this.#onConflict.set);
        const setClauses = setEntries.map(([key, value]) => {
          const col = getCol(this.#table, key);
          if (value === undefined)
            return null;
          return `${col.name} = excluded.${col.name}`;
        }).filter(Boolean);
        if (setClauses.length > 0) {
          sql += ` ON CONFLICT (${targetNames}) DO UPDATE SET ${setClauses.join(", ")}`;
        }
      }
    }
    if (this.#returning) {
      if (Array.isArray(this.#returning)) {
        const cols = this.#returning.map((k) => getCol(this.#table, k).name).join(", ");
        sql += ` RETURNING ${cols}`;
      } else {
        sql += " RETURNING *";
      }
    }
    return { sql, params };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      if (this.#returning) {
        const rows = await this.#executor.all(sql, params);
        const records = rows;
        if (Array.isArray(this.#returning)) {
          return records.map((r) => decodeSelectedRow(r, this.#table, this.#returning));
        }
        return records.map((r) => decodeRow(r, this.#table));
      }
      await this.#executor.run(sql, params);
      return;
    } catch (e) {
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
}

class UpdateSetBuilder {
  #executor;
  #tableName;
  #table;
  constructor(executor, tableName, table) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
  }
  set(partial) {
    return new UpdateBuilder(this.#executor, this.#tableName, this.#table, partial);
  }
}

class UpdateBuilder {
  #executor;
  #tableName;
  #table;
  #set;
  #conditions;
  #returning;
  constructor(executor, tableName, table, set, conditions = [], returning = false) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
    this.#set = set;
    this.#conditions = conditions;
    this.#returning = returning;
  }
  set(partial) {
    return new UpdateBuilder(this.#executor, this.#tableName, this.#table, { ...this.#set, ...partial }, this.#conditions, this.#returning);
  }
  where(condition) {
    return new UpdateBuilder(this.#executor, this.#tableName, this.#table, this.#set, [...this.#conditions, condition], this.#returning);
  }
  returning(keys) {
    return new UpdateBuilder(this.#executor, this.#tableName, this.#table, this.#set, this.#conditions, keys ?? true);
  }
  toSQL() {
    validateColumnOwnership(this.#conditions, [this.#table], `UPDATE "${this.#tableName}"`);
    const params = [];
    const setClauses = [];
    for (const key of Object.keys(this.#set)) {
      const col = getCol(this.#table, key);
      if (col.__internal.hasOnUpdate) {
        setClauses.push(`${col.name} = ?`);
        params.push(col.__internal.encode(new Date));
        continue;
      }
      setClauses.push(`${col.name} = ?`);
      params.push(col.__internal.encode(this.#set[key]));
    }
    let sql = `UPDATE ${this.#tableName} SET ${setClauses.join(", ")}`;
    const where = compileConditions(this.#conditions, params);
    if (where !== "1=1")
      sql += ` WHERE ${where}`;
    if (this.#returning) {
      if (Array.isArray(this.#returning)) {
        const cols = this.#returning.map((k) => getCol(this.#table, k).name).join(", ");
        sql += ` RETURNING ${cols}`;
      } else {
        sql += " RETURNING *";
      }
    }
    return { sql, params };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      if (this.#returning) {
        const rows = await this.#executor.all(sql, params);
        const records = rows;
        if (Array.isArray(this.#returning)) {
          return records.map((r) => decodeSelectedRow(r, this.#table, this.#returning));
        }
        return records.map((r) => decodeRow(r, this.#table));
      }
      await this.#executor.run(sql, params);
      return;
    } catch (e) {
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
}

class DeleteBuilder {
  #executor;
  #tableName;
  #table;
  #conditions;
  #returning;
  constructor(executor, tableName, table, conditions = [], returning = false) {
    this.#executor = executor;
    this.#tableName = tableName;
    this.#table = table;
    this.#conditions = conditions;
    this.#returning = returning;
  }
  where(condition) {
    return new DeleteBuilder(this.#executor, this.#tableName, this.#table, [...this.#conditions, condition], this.#returning);
  }
  returning(keys) {
    return new DeleteBuilder(this.#executor, this.#tableName, this.#table, this.#conditions, keys ?? true);
  }
  toSQL() {
    validateColumnOwnership(this.#conditions, [this.#table], `DELETE from "${this.#tableName}"`);
    const params = [];
    let sql = `DELETE FROM ${this.#tableName}`;
    const where = compileConditions(this.#conditions, params);
    if (where !== "1=1")
      sql += ` WHERE ${where}`;
    if (this.#returning) {
      if (Array.isArray(this.#returning)) {
        const cols = this.#returning.map((k) => getCol(this.#table, k).name).join(", ");
        sql += ` RETURNING ${cols}`;
      } else {
        sql += " RETURNING *";
      }
    }
    return { sql, params };
  }
  async execute() {
    const { sql, params } = this.toSQL();
    try {
      if (this.#returning) {
        const rows = await this.#executor.all(sql, params);
        const records = rows;
        if (Array.isArray(this.#returning)) {
          return records.map((r) => decodeSelectedRow(r, this.#table, this.#returning));
        }
        return records.map((r) => decodeRow(r, this.#table));
      }
      await this.#executor.run(sql, params);
      return;
    } catch (e) {
      throw new FlintQueryError(`Failed to execute query: ${sql}`, e);
    }
  }
}
function nullCast() {
  return null;
}
function makeColumn(config) {
  const base = {
    name: config.name,
    __internal: {
      _type: undefined,
      sqlType: config.sqlType,
      isPrimaryKey: false,
      isNotNull: false,
      isUnique: false,
      hasDefault: false,
      defaultValue: undefined,
      defaultFn: undefined,
      isAutoIncrement: false,
      hasDefaultNow: false,
      hasOnUpdate: false,
      referencesTable: null,
      referencesColumn: null,
      encode: config.encode,
      decode: config.decode,
      tableName: null
    }
  };
  const col = {
    ...base,
    primaryKey() {
      return { ...this, __internal: { ...this.__internal, isPrimaryKey: true } };
    },
    notNull() {
      return { ...this, __internal: { ...this.__internal, isNotNull: true } };
    },
    unique() {
      return { ...this, __internal: { ...this.__internal, isUnique: true } };
    },
    default(value) {
      return { ...this, __internal: { ...this.__internal, hasDefault: true, defaultValue: value } };
    },
    defaultFn(fn) {
      return { ...this, __internal: { ...this.__internal, hasDefault: true, defaultFn: fn } };
    },
    references(target) {
      return {
        ...this,
        __internal: {
          ...this.__internal,
          referencesTable: target.__internal.tableName,
          referencesColumn: target.name
        }
      };
    }
  };
  return col;
}
function text(name) {
  return makeColumn({
    name: name ?? "",
    sqlType: "text",
    encode: (v) => v,
    decode: (v) => v == null ? nullCast() : v
  });
}
function integer(name) {
  const base = makeColumn({
    name: name ?? "",
    sqlType: "integer",
    encode: (v) => v,
    decode: (v) => v == null ? nullCast() : Number(v)
  });
  const intCol = {
    ...base,
    primaryKey() {
      return {
        ...this,
        __internal: { ...this.__internal, isPrimaryKey: true }
      };
    },
    notNull() {
      return {
        ...this,
        __internal: { ...this.__internal, isNotNull: true }
      };
    },
    unique() {
      return {
        ...this,
        __internal: { ...this.__internal, isUnique: true }
      };
    },
    default(value) {
      return {
        ...this,
        __internal: { ...this.__internal, hasDefault: true, defaultValue: value }
      };
    },
    defaultFn(fn) {
      return {
        ...this,
        __internal: { ...this.__internal, hasDefault: true, defaultFn: fn }
      };
    },
    autoIncrement() {
      return {
        ...this,
        __internal: { ...this.__internal, isAutoIncrement: true }
      };
    }
  };
  return intCol;
}
function table(name, columns, indexFn) {
  const stamped = Object.create(null);
  for (const [key, col] of Object.entries(columns)) {
    const columnName = col.name || key;
    const stampedInternal = { ...col.__internal, name: columnName, tableName: name };
    const stampedCol = {
      name: columnName,
      __internal: stampedInternal,
      primaryKey() {
        return { ...this, __internal: { ...stampedInternal, isPrimaryKey: true } };
      },
      notNull() {
        return { ...this, __internal: { ...stampedInternal, isNotNull: true } };
      },
      unique() {
        return { ...this, __internal: { ...stampedInternal, isUnique: true } };
      },
      default(value) {
        return {
          ...this,
          __internal: { ...stampedInternal, hasDefault: true, defaultValue: value }
        };
      },
      defaultFn(fn) {
        return { ...this, __internal: { ...stampedInternal, hasDefault: true, defaultFn: fn } };
      },
      references(target) {
        return {
          ...this,
          __internal: {
            ...stampedInternal,
            referencesTable: target.__internal.tableName,
            referencesColumn: target.name
          }
        };
      }
    };
    if ("autoIncrement" in col) {
      stampedCol.autoIncrement = function() {
        return { ...this, __internal: { ...stampedInternal, isAutoIncrement: true } };
      };
    }
    if ("defaultNow" in col) {
      stampedCol.defaultNow = function() {
        return { ...this, __internal: { ...stampedInternal, hasDefaultNow: true } };
      };
    }
    if ("onUpdate" in col) {
      stampedCol.onUpdate = function() {
        return { ...this, __internal: { ...stampedInternal, hasOnUpdate: true } };
      };
    }
    stamped[key] = stampedCol;
  }
  const result = Object.assign(stamped, {
    _: { name }
  });
  if (indexFn) {
    const raw = indexFn(result);
    if (raw.length > 0) {
      const tableObj = result;
      tableObj.__indexes = raw.map((item) => item.build());
    }
  }
  return result;
}
var TEXT_TYPES = new Set(["text", "varchar", "character", "char", "clob", "native character", "nvarchar", "nchar", "nyclob", "numeric"]);
var INTEGER_TYPES = new Set(["integer", "int", "smallint", "tinyint", "bigint", "unsigned big int", "int2", "int8", "mediumint"]);
var REAL_TYPES = new Set(["real", "float", "double", "double precision", "decimal"]);

// src/utils.ts
function createId() {
  return crypto.randomUUID();
}

// src/crypto.ts
var argon2 = null;
async function loadArgon2() {
  if (!argon2) {
    try {
      argon2 = await Promise.resolve().then(() => __toESM(require_argon2(), 1));
    } catch {
      throw new Error(`argon2 not installed. Run: bun add argon2
Or pass custom hash/verify functions to createAuth()`);
    }
  }
  return argon2;
}
async function hashPassword(password) {
  const argon2Mod = await loadArgon2();
  return argon2Mod.hash(password);
}
async function verifyPassword(password, hash) {
  const argon2Mod = await loadArgon2();
  return argon2Mod.verify(hash, password);
}

// src/session.ts
function generateToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
function isExpired(expiresAt) {
  return new Date(expiresAt) < new Date;
}

// src/schema.ts
var user = table("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("emailVerified").default(0),
  image: text("image"),
  role: text("role").default("user"),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull()
});
var session = table("session", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  userId: text("userId").notNull(),
  expiresAt: text("expiresAt").notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull()
});
var account = table("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId").notNull(),
  password: text("password"),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull()
});

// src/auth.ts
function createAuth(config) {
  const {
    db,
    hash = hashPassword,
    verify = verifyPassword,
    sessionExpiry = 60 * 60 * 24 * 7
  } = config;
  async function register(input) {
    const existing = await db.selectFrom(user).where(eq(user.email, input.email)).single().execute();
    if (existing) {
      throw new Error("Email already registered");
    }
    const now = new Date().toISOString();
    const userId = createId();
    const passwordHash = await hash(input.password);
    const [createdUser] = await db.insert(user).values({
      id: userId,
      name: input.name,
      email: input.email,
      emailVerified: 0,
      role: "user",
      createdAt: now,
      updatedAt: now
    }).returning().execute();
    await db.insert(account).values({
      id: createId(),
      accountId: input.email,
      providerId: "email",
      userId,
      password: passwordHash,
      createdAt: now,
      updatedAt: now
    });
    const sess = await createSession(userId);
    return { user: createdUser, session: sess };
  }
  async function login(input) {
    const foundUser = await db.selectFrom(user).where(eq(user.email, input.email)).single().execute();
    if (!foundUser) {
      throw new Error("Invalid email or password");
    }
    const foundAccount = await db.selectFrom(account).where(and(eq(account.userId, foundUser.id), eq(account.providerId, "email"))).single().execute();
    if (!foundAccount?.password) {
      throw new Error("Invalid email or password");
    }
    const valid = await verify(input.password, foundAccount.password);
    if (!valid) {
      throw new Error("Invalid email or password");
    }
    const sess = await createSession(foundUser.id);
    return { user: foundUser, session: sess };
  }
  async function getSession(token) {
    const foundSession = await db.selectFrom(session).where(eq(session.token, token)).single().execute();
    if (!foundSession)
      return null;
    if (isExpired(foundSession.expiresAt)) {
      await db.delete(session).where(eq(session.id, foundSession.id)).execute();
      return null;
    }
    const foundUser = await db.selectFrom(user).where(eq(user.id, foundSession.userId)).single().execute();
    if (!foundUser)
      return null;
    return { user: foundUser, session: foundSession };
  }
  async function logout(token) {
    await db.delete(session).where(eq(session.token, token)).execute();
  }
  async function createSession(userId) {
    const now = new Date;
    const expiresAt = new Date(now.getTime() + sessionExpiry * 1000);
    const [sess] = await db.insert(session).values({
      id: createId(),
      token: generateToken(),
      userId,
      expiresAt: expiresAt.toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }).returning().execute();
    return sess;
  }
  return {
    register,
    login,
    getSession,
    logout
  };
}
export {
  verifyPassword,
  user,
  session,
  isExpired,
  hashPassword,
  generateToken,
  createId,
  createAuth,
  account
};
