import jwt from "jsonwebtoken";
import type { SignOptions,JwtPayload } from "jsonwebtoken";
import config from "../config/env";


const generateToken = (payload :JwtPayload) => {
 const token = jwt.sign(payload,config.jwt_secret as string, {
    expiresIn:config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]> ,
 })
 return token ;
}

const verifyToken = (token :string) => {
    return jwt.verify(token,config.jwt_secret as string)
}

export const jwtHelper = {generateToken,verifyToken}