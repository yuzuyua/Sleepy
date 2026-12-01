// サーバーごとの設定を保存
const guildConfigs = {};

// Renderの環境変数からサーバー設定を取得
for (const [key, value] of Object.entries(process.env)) {

    // サーバー名_GUILD_ID の形式を探す
    const match = key.match(
        /^([A-Z0-9]+)_GUILD_ID$/
    );

    if (!match) continue;

    // サーバー名を取得
    const serverName = match[1];

    // サーバーID
    const guildId = value;

    // 関連する環境変数を取得
    const memberRoleId =
        process.env[`${serverName}_MEMBER_ROLE_ID`];

    const adminRoleId =
        process.env[`${serverName}_ADMIN_ROLE_ID`];

    // ログチャンネル設定
    const logChannels = {
        move: process.env[`${serverName}_LOG_MOVE_CHANNEL_ID`],
        mute: process.env[`${serverName}_LOG_MUTE_CHANNEL_ID`],
        status: process.env[`${serverName}_LOG_STATUS_CHANNEL_ID`]
    };


    // 必須設定の確認
    if (!memberRoleId || !adminRoleId) {

        console.warn(
            `Sleepy: ${serverName} のロール設定が不足しています。`
        );

        continue;
    }


    // サーバー設定を登録
    guildConfigs[guildId] = {
        memberRoleId,
        adminRoleId,
        logs: logChannels
    };

    console.log(
        `Sleepy: サーバー設定読み込み完了 → ${serverName}`
    );
}


// サーバーごとの設定を取得
export function getGuildConfig(guildId) {
    return guildConfigs[guildId] ?? null;
}


// 登録されているサーバーID一覧
export function getGuildIds() {
    return Object.keys(guildConfigs);
}
