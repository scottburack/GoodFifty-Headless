import assert from "node:assert/strict";
import { test } from "node:test";

import { fromDkProps, selectedCauseIds, toDkProps } from "./causes.ts";

test("toDkProps matches the live widget's format", () => {
  assert.equal(toDkProps([6512, 3230, 6513]), "all:3230,6512,6513");
  assert.equal(toDkProps([3200, 3230, 6512, 6513, 6693]), "all:3200,3230,6512,6513,6693");
});

test("toDkProps returns null for no selection, so the attribute is removed", () => {
  assert.equal(toDkProps([]), null);
});

test("toDkProps drops duplicates and IDs that aren't causes", () => {
  assert.equal(toDkProps([3230, 3230, 9999]), "all:3230");
  assert.equal(toDkProps([9999]), null);
});

test("fromDkProps round-trips and ignores bad input", () => {
  assert.deepEqual(fromDkProps("all:3230,6512"), [3230, 6512]);
  assert.deepEqual(fromDkProps(toDkProps([6693, 3200])), [3200, 6693]);
  assert.deepEqual(fromDkProps(""), []);
  assert.deepEqual(fromDkProps(null), []);
  assert.deepEqual(fromDkProps("3230,6512"), []);
  assert.deepEqual(fromDkProps("all:3230,9999"), [3230]);
});

test("selectedCauseIds reads the _dk_props attribute from a cart", () => {
  const attributes = [
    { key: "_dk_opt_in", value: "" },
    { key: "_dk_props", value: "all:3200,6693" },
  ];
  assert.deepEqual(selectedCauseIds(attributes), [3200, 6693]);
  assert.deepEqual(selectedCauseIds([]), []);
});