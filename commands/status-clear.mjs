export const devOnly = true;

import { SlashCommandBuilder } from "discord.js";
import { sendLog } from "../utils/logger.mjs";

export const data = new SlashCommandBuilder()
    .setName("status-clear")
    .setDescription("現在参加しているVCのステータスを解除します");

export const requiredRole = "member";

export async function execute(interaction, { config }) {
    // 操作者
    const bashikko = interaction.user;

    // 操作者のサーバー情報
    const member = await interaction.guild.members.fetch(
        interaction.user.id
    );

    // 操作者が参加しているVC
    const channel = member.voice.channel;

    // VCに接続されていない場合
    if (!channel) {
        await interaction.reply({
            content: "VCに参加してから実行してね",
            ephemeral: true
        });
        return;
    }

    // ステータスを解除
    const splat = await interaction.client.rest.put(
        `/channels/${channel.id}/voice-status`,
        {
            body: {
                status: null
            }
        }
    );

    // 操作ログ
    await sendLog(
        interaction,
        config,
        "status",
        "チャンネルステータス解除",
        null,
        `解除先：${channel.name}\n操作者：${bashikko.tag}`
    );

    // 操作者への確認メッセージ
    await interaction.reply({
        content: `**${channel.name}** のチャンネルステータスを解除しました！`,
        ephemeral: true
    });
}

export default {
    data,
    execute,
    requiredRole
};
