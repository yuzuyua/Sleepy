// ユーザーの権限を判定する
export async function getUserAccess(interaction, config) {

    // サーバー外からの操作は禁止
    if (!interaction.inGuild()) {
        return { role: "none" };
    }

    // サーバー設定が存在しない場合
    if (!config) {
        return { role: "none" };
    }

    // 操作者のサーバー情報を取得
    const member = await interaction.guild.members.fetch(
        interaction.user.id
    );

    // 運営ロールを確認
    const isAdmin = member.roles.cache.has(
        config.adminRoleId
    );

    // メンバーロールを確認
    const isMember = member.roles.cache.has(
        config.memberRoleId
    );

    // 運営ロールを優先
    if (isAdmin) {
        return { role: "admin" };
    }

    // メンバーロールを確認
    if (isMember) {
        return { role: "member" };
    }

    // どちらのロールも持っていない
    return { role: "none" };
}


// 機能の利用権限を確認する
export function canUseFeature(access, requiredRole) {

    // 運営はすべて利用可能
    if (access.role === "admin") {
        return true;
    }

    // メンバー向け機能
    if (
        access.role === "member" &&
        requiredRole === "member"
    ) {
        return true;
    }

    // それ以外は利用不可
    return false;
}