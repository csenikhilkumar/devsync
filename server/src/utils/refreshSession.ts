import { getRedis } from "../config/Redis";

const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const buildSessionKey = (userId:string,jti:string):string=>{
    return `refresh:${userId}:${jti}`;
};

export const saveRefreshSession = async(
    userId : string,
    jti : string
) : Promise<void>=>{
    const redis = getRedis();
    const key = buildSessionKey(userId,jti);
    await redis.set(key,"valid","EX",REFRESH_TTL_SECONDS);
};

export const hasRefreshSession = async(
    userId : string,
    jti : string,
):Promise<boolean>=>{
    const redis = getRedis();
    const key = buildSessionKey(userId,jti);
    const exists = await redis.exists(key);

    return exists == 1;
};

export const deleteRefreshSession = async(
    userId : string,
    jti : string,
):Promise<void>=>{
    const redis = getRedis()
    const key = buildSessionKey(userId,jti)
    await redis.del(key)
}

export const revokAllUserSessions = async(
    userId : string,
    jti : string
):Promise<void>=>{
    const redis = getRedis()
    const key = await redis.keys(`refresh:${userId}:*`)
    if(key.length > 0 ){
        await redis.del(...key)
    }

}

