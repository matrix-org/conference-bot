import { test, expect, jest } from "@jest/globals";
import { InviteMeCommand } from "../../commands/InviteMeCommand";
import { ConferenceMatrixClient } from "../../ConferenceMatrixClient";
import { Conference } from "../../Conference";

function makeCommand() {
    const client = {
        replyHtmlNotice: jest.fn(async () => "$reply"),
        resolveRoom: jest.fn(async () => "!target:example.org"),
        getJoinedRoomMembers: jest.fn(async () => []),
        inviteUser: jest.fn(async () => {}),
        unstableApis: {
            addReactionToEvent: jest.fn(async () => "$reaction"),
        },
    };
    const conference = {
        storedAuditoriums: [],
        storedAuditoriumBackstages: [],
        storedInterestRooms: [],
    };
    const command = new InviteMeCommand(client as unknown as ConferenceMatrixClient, conference as unknown as Conference);
    return { client, command };
}

const event = { sender: "@sender:example.org", event_id: "$event" };

test("inviteto ignores repeated spaces between user IDs", async () => {
    const { client, command } = makeCommand();

    // "inviteto #room:example.org @alice:example.org  @bob:example.org"
    await command.run("!command:example.org", event, ["#room:example.org", "@alice:example.org", "", "@bob:example.org"]);

    expect(client.replyHtmlNotice).not.toHaveBeenCalled();
    expect(client.inviteUser.mock.calls).toEqual([
        ["@alice:example.org", "!target:example.org"],
        ["@bob:example.org", "!target:example.org"],
    ]);
});

test("inviteto still rejects invalid user IDs", async () => {
    const { client, command } = makeCommand();

    await command.run("!command:example.org", event, ["#room:example.org", "@alice:example.org", "", "bob"]);

    expect(client.replyHtmlNotice).toHaveBeenCalledWith("!command:example.org", event, "Invalid user ID(s): bob");
    expect(client.inviteUser).not.toHaveBeenCalled();
});
