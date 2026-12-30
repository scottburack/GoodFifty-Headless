import assert from "node:assert/strict";
import { test } from "node:test";

import { type Cause, fromDkProps, selectedCauseIds, toDkProps } from "./causes.ts";

// Test fixture: the real list comes from Sanity at runtime.
const CAUSES: Cause[] = [3200, 3230, 6512, 6513, 6693].map((dailyKarmaId, index) => ({
  dailyKarmaId,
  name: `Cause ${dailyKarmaId}`,
  slug: `cause-${dailyKarmaId}`,
  mission: "",
  sortOrder: index + 1,
}));

test("toDkProps matches the live widget's format", () => {
  assert.equal(toDkProps([6512, 3230, 6513], CAUSES), "all:3230,6512,6513");
  assert.equal(toDkProps([3200, 3230, 6512, 6513, 6693], CAUSES), "all:3200,3230,6512,6513,6693");
});

test("toDkProps returns null for no selection, so the attribute is removed", () => {
  assert.equal(toDkProps([], CAUSES), null);
});

test("toDkProps drops duplicates and IDs that aren't causes", () => {
  assert.equal(toDkProps([3230, 3230, 9999], CAUSES), "all:3230");
  assert.equal(toDkProps([9999], CAUSES), null);
});

test("fromDkProps round-trips and ignores bad input", () => {
  assert.deepEqual(fromDkProps("all:3230,6512", CAUSES), [3230, 6512]);
  assert.deepEqual(fromDkProps(toDkProps([6693, 3200], CAUSES), CAUSES), [3200, 6693]);
  assert.deepEqual(fromDkProps("", CAUSES), []);
  assert.deepEqual(fromDkProps(null, CAUSES), []);
  assert.deepEqual(fromDkProps("3230,6512", CAUSES), []);
  assert.deepEqual(fromDkProps("all:3230,9999", CAUSES), [3230]);
});

test("a cause removed from Sanity drops out of the selection", () => {
  const withoutOrangutans = CAUSES.filter((cause) => cause.dailyKarmaId !== 6512);
  assert.deepEqual(fromDkProps("all:3230,6512", withoutOrangutans), [3230]);
  assert.equal(toDkProps([3230, 6512], withoutOrangutans), "all:3230");
});

test("selectedCauseIds reads the _dk_props attribute from a cart", () => {
  const attributes = [
    { key: "_dk_opt_in", value: "" },
    { key: "_dk_props", value: "all:3200,6693" },
  ];
  assert.deepEqual(selectedCauseIds(attributes, CAUSES), [3200, 6693]);
  assert.deepEqual(selectedCauseIds([], CAUSES), []);
});