import { MatrixClient, RoomCreateOptions } from "matrix-bot-sdk";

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

/**
 * Returns the users who have implicit, unlimited power in a room, given its
 * `m.room.create` event. Empty for room versions without privileged creators.
 */
export function privilegedCreatorsOf(createEvent: { sender: string, content: Record<string, unknown> }): string[] {
    const roomVersion = typeof createEvent.content.room_version === "string" ? createEvent.content.room_version : "1";
    if (!roomVersionHasPrivilegedCreators(roomVersion)) {
        return [];
    }
    const additionalCreators = createEvent.content.additional_creators;
    return [
        createEvent.sender,
        ...(Array.isArray(additionalCreators) ? additionalCreators.filter(c => typeof c === "string") : []),
    ];
}

/**
 * Returns the users who have implicit, unlimited power in the given room.
 * These users must not appear in the `users` map of the room's power levels.
 */
export async function getPrivilegedCreators(client: MatrixClient, roomId: string): Promise<string[]> {
    // We need the sender of the create event, which fetching the state event alone doesn't give us.
    const state = await client.getRoomState(roomId);
    const createEvent = state.find(e => e.type === "m.room.create" && e.state_key === "");
    if (!createEvent) {
        throw new Error(`No m.room.create event found in ${roomId}`);
    }
    return privilegedCreatorsOf(createEvent);
}
