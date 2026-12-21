import { test, expect } from "@jest/globals";
import { removeCreatorFromPowerLevelOverride, roomVersionHasPrivilegedCreators } from "../../utils/roomVersions";

test("roomVersionHasPrivilegedCreators", () => {
    expect(roomVersionHasPrivilegedCreators("1")).toBe(false);
    expect(roomVersionHasPrivilegedCreators("10")).toBe(false);
    expect(roomVersionHasPrivilegedCreators("11")).toBe(false);
    expect(roomVersionHasPrivilegedCreators("org.matrix.msc1234")).toBe(false);

    expect(roomVersionHasPrivilegedCreators("org.matrix.hydra.11")).toBe(true);
    expect(roomVersionHasPrivilegedCreators("12")).toBe(true);
    expect(roomVersionHasPrivilegedCreators("13")).toBe(true);
});

test("removeCreatorFromPowerLevelOverride removes only the creator", () => {
    const opts = {
        name: "room",
        power_level_content_override: {
            ban: 50,
            users: {
                "@bot:example.org": 100,
                "@mod:example.org": 50,
            },
        },
    };
    expect(removeCreatorFromPowerLevelOverride(opts, "@bot:example.org")).toEqual({
        name: "room",
        power_level_content_override: {
            ban: 50,
            users: {
                "@mod:example.org": 50,
            },
        },
    });
    // The input must not be mutated.
    expect(opts.power_level_content_override.users["@bot:example.org"]).toBe(100);
});

test("removeCreatorFromPowerLevelOverride copes with missing power levels", () => {
    expect(removeCreatorFromPowerLevelOverride({ name: "room" }, "@bot:example.org")).toEqual({ name: "room" });
    expect(removeCreatorFromPowerLevelOverride({ power_level_content_override: { ban: 50 } }, "@bot:example.org"))
        .toEqual({ power_level_content_override: { ban: 50 } });
});
