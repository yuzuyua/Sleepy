export const devOnly = true;

import { SlashCommandBuilder } from "discord.js";
import { sendLog } from "../utils/logger.mjs";

export const data = new SlashCommandBuilder()
    .setName("bye")
    .setDescription("メンバーをVCから切断します")
    .addUserOption(option =>
        option
            .setName("s_member")
            .setDescription("メンバーを指定")
            .setRequired(true)
    );

export const devOnly = true;
export const requiredRole = "member";

export async function execute(interaction, { config }) {

    // 操作者
    const shibakitai = interaction.user;

    // 切断するメンバー
    const superjump = interaction.options.getMember("s_member");

    // メンバーが取得できなかった場合
    if (!superjump) {
        await interaction.reply({
            content: "切断するメンバーを取得できませんでした。",
            ephemeral: true
        });
        return;
    }

    // 切断元
    const start = superjump.voice.channel
        ? superjump.voice.channel.name
        : "そのユーザーはVCにいません";

    // VCに接続されていない場合
    if (!superjump.voice.channel) {
        await interaction.reply({
            content: "そのユーザーはVCにいません。",
            ephemeral: true
        });
        return;
    }

    // 切断を実行
    const splat = await superjump.voice.setChannel(null);

    // 操作ログ
    await sendLog(
        interaction,
        config,
        "move",
        "メンバー切断",
        superjump.user,
        `切断元：${start}`
    );

    // 操作者への確認メッセージ
    await interaction.reply({
        content: `${superjump} を **${start}** から切断しました！`,
        ephemeral: true
    });
}

export default {
    data,
    execute,
    requiredRole
};
