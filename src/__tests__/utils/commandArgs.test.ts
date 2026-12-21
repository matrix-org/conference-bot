/*
Copyright 2026 The Matrix.org Foundation C.I.C.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/

import { describe, it, expect } from "@jest/globals";
import { splitCommandArgs } from "../../utils/commandArgs";

describe("splitCommandArgs", () => {
    it("splits arguments separated by single spaces", () => {
        expect(splitCommandArgs("inviteto #room @a:example.org @b:example.org")).toEqual([
            "inviteto",
            "#room",
            "@a:example.org",
            "@b:example.org",
        ]);
    });

    it("ignores repeated spaces between invitees (regression for #275)", () => {
        const args = splitCommandArgs("inviteto #room @a:example.org  @b:example.org   @c:example.org");
        expect(args).toEqual(["inviteto", "#room", "@a:example.org", "@b:example.org", "@c:example.org"]);
        expect(args.every((arg) => arg.length > 0)).toBe(true);
    });

    it("ignores repeated spaces between the command and the room", () => {
        expect(splitCommandArgs("inviteto   #room @a:example.org")).toEqual([
            "inviteto",
            "#room",
            "@a:example.org",
        ]);
    });

    it("ignores leading and trailing whitespace", () => {
        expect(splitCommandArgs("  inviteto #room  ")).toEqual(["inviteto", "#room"]);
    });

    it("treats tabs and newlines as separators", () => {
        expect(splitCommandArgs("inviteto\t#room\n@a:example.org")).toEqual([
            "inviteto",
            "#room",
            "@a:example.org",
        ]);
    });

    it("returns no arguments for empty or whitespace-only input", () => {
        expect(splitCommandArgs("")).toEqual([]);
        expect(splitCommandArgs("   ")).toEqual([]);
    });
});