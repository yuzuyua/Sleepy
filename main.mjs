import {
    Client,
    GatewayIntentBits,
    Collection
} from "discord.js";

import express from "express";

import fs from "node:fs/promises";
import path from "node:path";
import {
    fileURLToPath,
    pathToFileURL
} from "node:url";

import { handleInteraction } from "./handler/interaction-handler.mjs";

// 現在のファイルの場所を取得
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Discord Botを作成
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates
    ]
});

// コマンドを保存する場所
client.commands = new Collection();

// コマンドを読み込む
async function loadCommands() {

    const commandsPath = path.join(
        __dirname,
        "commands"
    );

    const files = await fs.readdir(commandsPath);

    for (const file of files) {

        // .mjsファイルだけ読み込む
        if (!file.endsWith(".mjs")) continue;

        const filePath = path.join(
            commandsPath,
            file
        );

        const command = await import(
            pathToFileURL(filePath).href
        );

        const commandData = command.default;

        // コマンド情報が正しく存在するか確認
        if (!commandData?.data || !commandData?.execute) {
            console.warn(
                `Sleepy: コマンドの形式が確認できません: ${file}`
            );
            continue;
        }

        // コマンドを登録
        client.commands.set(
            commandData.data.name,
            commandData
        );

        console.log(
            `Sleepy: コマンド読み込み完了 → ${commandData.data.name}`
        );
    }
}

// Bot起動時
client.once("clientReady", () => {

    console.log(
        `Sleepy 起動完了！ログインユーザー: ${client.user.tag}`
    );
});

// コマンド実行時
client.on(
    "interactionCreate",
    handleInteraction
);

// Render用のWebサーバー
const app = express();

app.get("/", (req, res) => {
    res.send("Sleepy is running!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(
        `Sleepy: Webサーバー起動 → ${PORT}`
    );
});

// 起動処理
async function start() {

    // TOKENが設定されているか確認
    if (!process.env.TOKEN) {
        throw new Error(
            "TOKENが設定されていません！"
        );
    }

    // コマンドを読み込む
    await loadCommands();

    // Discordにログイン
    await client.login(process.env.TOKEN);
}

// Bot起動
start().catch(error => {
    console.error(
        "Sleepyの起動に失敗しました…",
        error
    );
});
