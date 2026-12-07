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

/**
 * Splits the text following a command prefix into its arguments.
 *
 * Any run of whitespace counts as a single separator, so extra spaces
 * (or tabs/newlines) between arguments never produce empty arguments.
 *
 * @param body - The text after the command prefix, e.g. "inviteto #room @a:example.org".
 * @returns The non-empty arguments, in order. Empty if `body` is blank.
 */
export function splitCommandArgs(body: string): string[] {
    return body.split(/\s+/).filter((arg) => arg.length > 0);
}