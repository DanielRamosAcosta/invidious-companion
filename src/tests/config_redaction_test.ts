import { assertEquals } from "./deps.ts";
import { ConfigSchema, redactConfig } from "../lib/helpers/config.ts";

const SECRET_KEY = "CHANGEMEexample1";

Deno.test("Config redaction for logging", async (t) => {
    await t.step("masks credentials", () => {
        const config = ConfigSchema.parse({
            server: { secret_key: SECRET_KEY },
            networking: { proxy: "http://user:CHANGE_ME@127.0.0.1:8080" },
            youtube_session: { cookies: "SID=CHANGE_ME" },
        });

        const redacted = redactConfig(config);

        assertEquals(redacted.server.secret_key, "***");
        assertEquals(redacted.networking.proxy, "http://***@127.0.0.1:8080");
        assertEquals(redacted.youtube_session.cookies, "***");
        assertEquals(config.server.secret_key, SECRET_KEY);
        assertEquals(config.youtube_session.cookies, "SID=CHANGE_ME");
    });

    await t.step("keeps unset and non-sensitive values visible", () => {
        const config = ConfigSchema.parse({
            server: { secret_key: SECRET_KEY },
            networking: { proxy: "socks5://127.0.0.1:9150" },
        });

        const redacted = redactConfig(config);

        assertEquals(redacted.networking.proxy, "socks5://127.0.0.1:9150");
        assertEquals(redacted.youtube_session.cookies, "");
        assertEquals(redacted.server.port, config.server.port);
    });
});
