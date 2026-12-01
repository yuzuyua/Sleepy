export const devOnly = true;

import { SlashCommandBuilder } from "discord.js";
import { sendLog } from "../utils/logger.mjs";

export const data = new SlashCommandBuilder()
    .setName("mute")
    .setDescription("ミュートに設定/解除します")
    .addUserOption(option =>
        option
            .setName("member")
            .setDescription("設定/解除させるメンバー")
            .setRequired(true)
    );

export const devOnly = true;
export const requiredRole = "member";

export async function execute(interaction, { config }) {

    // 操作者
    const bashikko = interaction.user;

    // 対象メンバー
    const superjump = interaction.options.getMember("member");

    // VC
    const start = superjump?.voice.channel
        ? superjump.voice.channel.name
        : "接続されていません";

    // メンバーが取得できなかった場合
    if (!superjump) {
        await interaction.reply({
            content: "対象のメンバーを取得できませんでした。",
            ephemeral: true
        });
        return;
    }

    // VCに接続されていない場合
    if (!superjump.voice.channel) {
        await interaction.reply({
            content: "対象のメンバーがVCにいません。",
            ephemeral: true
        });
        return;
    }

    // ミュート状態を切り替える
    const odamari = !superjump.voice.serverMute;

    // ミュート/解除を実行
    await superjump.voice.setMute(odamari);

    // 操作内容
    const action = odamari
        ? "メンバーミュート"
        : "メンバーミュート解除";

    // 操作ログ
    await sendLog(
        interaction,
        config,
        "mute",
        action,
        superjump.user,
        `対象VC：${start}`
    );

    // 操作者への確認メッセージ
    await interaction.reply({
        content: odamari
            ? `${superjump} をミュートにしました！`
            : `${superjump} のミュートを解除しました！`,
        ephemeral: true
    });
}

export default {
    data,
    execute,
    requiredRole
};
