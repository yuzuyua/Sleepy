// 共通エラー処理
export async function handleError(
    interaction,
    error,
    config,
    type = "general"
) {

    // エラーの詳細をRenderのログに出力
    console.error("Sleepy Error:", {
        command: interaction.commandName,
        guildId: interaction.guildId,
        userId: interaction.user.id,
        type,
        error
    });

    // ユーザーに表示するメッセージ
    let message;

    if (type === "no-access") {
        message =
            "現在Sleepyを操作する権限がありません。詳細は管理者までお問い合わせください。";
    }

    else if (type === "admin-only") {
        message =
            "こちらは管理者専用機能です。";
    }

    else {
        message = "エラーが発生しました。\nお困りの際は管理者までご連絡ください。";
    }

    // エラー通知を送信
    try {

        // すでに返信済みの場合
        if (interaction.replied) {
            await interaction.followUp({
                content: message,
                ephemeral: true
            });
        }

        // すでに応答処理を開始している場合
        else if (interaction.deferred) {
            await interaction.editReply({
                content: message
            });
        }

        // まだ応答していない場合
        else {
            await interaction.reply({
                content: message,
                ephemeral: true
            });
        }

    } catch (replyError) {
        console.error(
            "Sleepy: エラーメッセージの送信にも失敗しました。",
            replyError
        );
    }
}