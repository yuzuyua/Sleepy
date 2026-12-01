export const devOnly = true;

import { SlashCommandBuilder } from "discord.js";
import { sendLog } from "../utils/logger.mjs";

export const data = new SlashCommandBuilder()
    .setName("speakermute")
    .setDescription("スピーカーミュートを設定/解除します")
    .addUserOption(option =>
        option
            .setName("sm_member")
            .setDescription("設定/解除するメンバー")
            .setRequired(true)
    );

export const devOnly = true;
export const requiredRole = "member";

export async function execute(interaction, { config }) {

    // 操作者
    const player = interaction.user;

    // 対象メンバー
    const suyapi = interaction.options.getMember("sm_member");

    // メンバーが取得できなかった場合
    if (!suyapi) {
        await interaction.reply({
            content: "対象のメンバーを取得できませんでした。",
            ephemeral: true
        });
        return;
    }

    // VCに接続されていない場合
    if (!suyapi.voice.channel) {
        await interaction.reply({
            content: "対象のメンバーがVCにいません。",
            ephemeral: true
        });
        return;
    }

    // スピーカーミュート状態を切り替える
    const shizuka = !suyapi.voice.serverDeaf;

    // スピーカーミュート/解除を実行
    await suyapi.voice.setDeaf(shizuka);

    // 操作内容
    const action = shizuka
        ? "スピーカーミュート"
        : "スピーカーミュート解除";

    // 操作ログ
    await sendLog(
        interaction,
        config,
        "mute",
        action,
        suyapi.user,
        `対象VC：${suyapi.voice.channel.name}`
    );

    // 操作者への確認メッセージ
    await interaction.reply({
        content: shizuka
            ? `${suyapi} をスピーカーミュートにしました！`
            : `${suyapi} のスピミュを解除しました！`,
        ephemeral: true
    });
}

export default {
    data,
    execute,
    requiredRole
};
