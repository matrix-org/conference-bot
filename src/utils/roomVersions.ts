import { RoomCreateOptions } from "matrix-bot-sdk";

/**
 * Whether rooms of the given version grant their creators implicit, unlimited power
 * (MSC4289). In such rooms, creators must not appear in the `users` map of the
 * `m.room.power_levels` event.
 */
export function roomVersionHasPrivilegedCreators(roomVersion: string): boolean {
    if (roomVersion === "org.matrix.hydra.11") {
        return true;
    }
    if (/^\d+$/.test(roomVersion)) {
        return parseInt(roomVersion, 10) >= 12;
    }
    // Unknown unstable room version: assume the older behaviour.
    return false;
}

/**
 * Returns a copy of the room creation options, with the creator removed from the
 * power level override's `users` map.
 */
export function removeCreatorFromPowerLevelOverride<T extends RoomCreateOptions>(opts: T, creatorUserId: string): T {
    const users = opts.power_level_content_override?.users;
    if (!users || !(creatorUserId in users)) {
        return opts;
    }
    const { [creatorUserId]: _, ...otherUsers } = users;
    return {
        ...opts,
        power_level_content_override: {
            ...opts.power_level_content_override,
            users: otherUsers,
        },
    };
}
