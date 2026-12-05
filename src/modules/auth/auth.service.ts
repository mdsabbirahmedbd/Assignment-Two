import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { jwtHelper } from "../../utils/jwthelper";
import { compairPassword, hashPassword } from "../../utils/passwordHelper";
import type { Iuser } from "./auth.interface";



const register = async (payload: Iuser) => {
  const { name, email, password, role } = payload;

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rows.length > 0) {
    throw new AppError("Email already registered", 409);
  }

  const hashed_pass = await hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashed_pass, role]
  );

  return result.rows[0];
};

const login =  async (email : string, password : string) => {
   const isExist = await pool.query(`
    SELECT * FROM users WHERE email = $1
    `,[email])

    const user = isExist.rows[0]

    if(!user) throw new AppError("Invalid email or password",401)
    
    const isMatch = await compairPassword(password,user?.password)
   if (!isMatch) throw new AppError("Invalid email or password", 401);
  

   const token = await jwtHelper.generateToken({ id: user.id, role: user.role })

    return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
   
}
export const  authService = {register,login}