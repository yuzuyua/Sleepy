import { getGuildConfig } from "../utils/guild-config.mjs";

import {
    getUserAccess,
    canUseFeature
} from "../utils/permission.mjs";

import { handleError } from "../utils/error-handler.mjs";

// コマンドの実行処理
export async function handleInteraction(interaction) {

    // スラッシュコマンド以外は無視
    if (!interaction.isChatInputCommand()) return;

    // 実行するコマンドを取得
    const command = interaction.client.commands.get(
        interaction.commandName
    );

    // コマンドが見つからない場合
    if (!command) {
        console.error(
            `Sleepy: コマンドが見つかりません！: ${interaction.commandName}`
        );
        return;
    }

    // サーバー設定を取得
    const config = getGuildConfig(interaction.guildId);

    try {

        // 操作者の権限を確認
        const access = await getUserAccess(
            interaction,
            config
        );

        // コマンドに必要な権限を取得
        const requiredRole = command.requiredRole ?? "member";

        // 権限が足りない場合
        if (!canUseFeature(access, requiredRole)) {

            const errorType =
                access.role === "member" &&
                requiredRole === "admin"
                    ? "admin-only"
                    : "no-access";

            await handleError(
                interaction,
                null,
                config,
                errorType
            );

            return;
        }

        // コマンドを実行
        await command.execute(interaction, {
            config,
            access
        });

    } catch (error) {

        // エラー発生時の共通処理
        await handleError(
            interaction,
            error,
            config,
            "general"
        );
    }
}