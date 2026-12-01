// サーバーごとの設定を保存
const guildConfigs = {};

// ログサーバーのチャンネル設定
const logChannels = {
    move: process.env.SLEEPY_LOG_MOVE_CHANNEL_ID,
    mute: process.env.SLEEPY_LOG_MUTE_CHANNEL_ID,
    status: process.env.SLEEPY_LOG_STATUS_CHANNEL_ID
};


// Renderの環境変数からサーバー設定を取得
for (const [key, value] of Object.entries(process.env)) {

    // SERVER番号_GUILD_ID の形式を探す
    const match = key.match(
        /^SERVER(\d+)_GUILD_ID$/
    );

    if (!match) continue;

    // SERVER番号を取得
    const serverNumber = match[1];

    // サーバーID
    const guildId = value;

    // 関連する環境変数を取得
    const memberRoleId =
        process.env[`SERVER${serverNumber}_MEMBER_ROLE_ID`];

    const adminRoleId =
        process.env[`SERVER${serverNumber}_ADMIN_ROLE_ID`];

    const contactChannelId =
        process.env[`SERVER${serverNumber}_CONTACT_CHANNEL_ID`];


    // 必須設定の確認
    if (!memberRoleId || !adminRoleId) {

        console.warn(
            `Sleepy: SERVER${serverNumber} のロール設定が不足しています。`
        );

        continue;
    }


    // サーバー設定を登録
    guildConfigs[guildId] = {
        memberRoleId,
        adminRoleId,
        contactChannelId: contactChannelId || null,
        logs: logChannels
    };

    console.log(
        `Sleepy: サーバー設定読み込み完了 → SERVER${serverNumber}`
    );
}


// サーバーごとの設定を取得
export function getGuildConfig(guildId) {
    return guildConfigs[guildId] ?? null;
}


// 登録されているサーバーID一覧を取得
export function getGuildIds() {
    return Object.keys(guildConfigs);
}