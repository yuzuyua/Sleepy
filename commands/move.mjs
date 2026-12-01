export const decOnly = true;

import { SlashCommandBuilder, ChannelType } from "discord.js";
import { sendLog } from "../utils/logger.mjs";

export const data = new SlashCommandBuilder()
    .setName("move")
    .setDescription("メンバーを移動させます")
    .addUserOption(option =>
        option
            .setName("member")
            .setDescription("移動させるメンバー")
            .setRequired(true)
    )
    .addChannelOption(option =>
        option
            .setName("channel")
            .setDescription("移動先のチャンネル")
            .addChannelTypes(ChannelType.GuildVoice)
            .setRequired(true)
    );

// このコマンドに必要な権限
export const requiredRole = "member";

export async function execute(interaction, { config }) {

    // 操作者
    const bashikko = interaction.user;

    // 移動させるメンバー
    const superjump = interaction.options.getMember("member");

    // 移動先
    const spawn = interaction.options.getChannel("channel");

    // 移動元
    const start = superjump?.voice.channel
        ? superjump.voice.channel.name
        : "接続されていません";

    // メンバーが取得できなかった場合
    if (!superjump) {
        await interaction.reply({
            content: "移動させるメンバーを取得できませんでした。",
            ephemeral: true
        });
        return;
    }

    // 通話に参加していない場合
    if (!superjump.voice.channel) {
        await interaction.reply({
            content: "移動させるメンバーが通話に参加していません。",
            ephemeral: true
        });
        return;
    }

    // すでに移動先にいる場合
    if (superjump.voice.channel.id === spawn.id) {
        await interaction.reply({
            content: "移動させるメンバーはすでに移動先にいます。",
            ephemeral: true
        });
        return;
    }

    // 移動を実行
    await superjump.voice.setChannel(spawn);

    // 操作ログ
    await sendLog(
        interaction,
        config,
        "move",
        "メンバー移動",
        superjump.user,
        `転送元：${start}\n転送先：${spawn.name}`
    );

    // 操作者への確認メッセージ
    await interaction.reply({
        content: `${superjump} を **${spawn.name}** に移動しました。`,
        ephemeral: true
    });
}

export default {
    data,
    execute,
    requiredRole
};
