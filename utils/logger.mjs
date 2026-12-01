import { EmbedBuilder } from "discord.js";

// 操作ログを送信する
export async function sendLog(
    interaction,
    config,
    category,
    action,
    targetUser = null,
    details = null
) {
    try {
        // ログチャンネルIDを取得
        const logChannelId = config?.logs?.[category];

        // ログチャンネルが設定されていない場合
        if (!logChannelId) {
            console.warn(
                `Sleepy: ${category} のログチャンネルが設定されていません！`
            );
            return;
        }

        // ログチャンネルを取得
        const logChannel =
            await interaction.client.channels.fetch(logChannelId);

        // チャンネルが存在しない場合
        if (!logChannel || !logChannel.isTextBased()) {
            console.warn(
                `Sleepy: ログチャンネルを取得できませんでした…ID: ${logChannelId}`
            );
            return;
        }

        // ログ内容を作成
        const embed = new EmbedBuilder()
            .setTitle("Sleepy 操作ログ")
            .setColor(0x5865F2)
            .addFields(
                {
                    name: "操作内容",
                    value: action,
                    inline: false
                },
                {
                    name: "操作者",
                    value: `${interaction.user.tag} (${interaction.user.id})`,
                    inline: false
                },
                {
                    name: "操作元サーバー",
                    value: `${interaction.guild.name} (${interaction.guild.id})`,
                    inline: false
                }
            )
            .setTimestamp();

        // 対象者がいる場合
        if (targetUser) {
            embed.addFields({
                name: "対象者",
                value: `${targetUser.tag} (${targetUser.id})`,
                inline: false
            });
        }

        // 詳細情報がある場合
        if (details) {
            embed.addFields({
                name: "詳細",
                value: details,
                inline: false
            });
        }

        // ログを送信
        await logChannel.send({
            embeds: [embed]
        });

    } catch (error) {
        // ログ送信失敗はRenderに記録
        console.error("Sleepy: 操作ログの送信に失敗しました…", {
            category,
            action,
            error
        });
    }
}