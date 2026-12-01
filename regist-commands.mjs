import {
    REST,
    Routes
} from "discord.js";

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pathToFileURL } from "node:url";

// 現在のファイルの場所
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Renderの環境変数
const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

// 登録するサーバーIDを取得
const GUILD_IDS = Object.entries(process.env)
    .filter(([key]) =>
        /^[A-Z0-9]+_GUILD_ID$/.test(key)
    )
    .map(([, value]) => value.trim())
    .filter(Boolean);

// 登録モード
const MODE = process.env.COMMAND_MODE || "deploy";

// Discord APIに接続
const rest = new REST({ version: "10" })
    .setToken(TOKEN);


// コマンドを読み込む
async function loadCommands() {

    const commandsPath = path.join(
        __dirname,
        "commands"
    );

    const files = await fs.readdir(commandsPath);

    const commands = [];

    for (const file of files) {

        if (!file.endsWith(".mjs")) continue;

        const filePath = path.join(
            commandsPath,
            file
        );

        const commandModule = await import(
            pathToFileURL(filePath).href
        );

        const command = commandModule.default;

        if (!command?.data) {
            console.warn(
                `Sleepy: コマンドデータがありません… → ${file}`
            );
            continue;
        }

        commands.push(command.data.toJSON());

        console.log(
            `Sleepy: 登録対象 → ${command.data.name}`
        );
    }

    return commands;
}


// コマンド登録処理
async function registerCommands() {

    // 必須環境変数の確認
    if (!TOKEN) {
        throw new Error("TOKENが設定されていません…");
    }

    if (!CLIENT_ID) {
        throw new Error("CLIENT_IDが設定されていません…");
    }

    if (GUILD_IDS.length === 0) {
        throw new Error(
            "CASILUNE_GUILD_ID または AJI_GUILD_ID が設定されていません…"
        );
    }

    // コマンド読み込み
    const commands = await loadCommands();

    // サーバーごとに処理
    for (const guildId of GUILD_IDS) {

        const route = Routes.applicationGuildCommands(
            CLIENT_ID,
            guildId
        );

        // 登録
        if (MODE === "deploy") {

            await rest.put(route, {
                body: commands
            });

            console.log(
                `Sleepy: ${guildId} にコマンドを登録しました！`
            );
        }

        // 全削除
        else if (MODE === "delete") {

            await rest.put(route, {
                body: []
            });

            console.log(
                `Sleepy: ${guildId} のコマンドを削除しました。`
            );
        }

        else {
            throw new Error(
                `COMMAND_MODEの設定を確認してね: ${MODE}`
            );
        }
    }
}


// 実行
registerCommands().catch(error => {
    console.error(
        "Sleepy: コマンド登録に失敗しました…",
        error
    );
});