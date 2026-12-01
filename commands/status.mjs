export const devOnly = true;

import { SlashCommandBuilder } from "discord.js";
import { sendLog } from "../utils/logger.mjs";

export const data = new SlashCommandBuilder()
    .setName("status")
    .setDescription("現在参加しているVCのステータスを設定します")
    .addStringOption(option =>
        option
            .setName("status")
            .setDescription("設定するステータス")
            .setRequired(true)
            .setMaxLength(500)
    );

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

    // 設定するステータス
    const status = interaction.options.getString("status");

    // ステータスを設定
    const splat = await interaction.client.rest.put(
        `/channels/${channel.id}/voice-status`,
        {
            body: {
                status
            }
        }
    );

    // 操作ログ
    await sendLog(
        interaction,
        config,
        "status",
        "チャンネルステータス設定",
        null,
        `設定先：${channel.name}\n設定内容：${status}\n操作者：${bashikko.tag}`
    );

    // 操作者への確認メッセージ
    await interaction.reply({
        content: `**${channel.name}** のステータスを設定しました！\n\n${status}`,
        ephemeral: true
    });
}

export default {
    data,
    execute,
    requiredRole
};
