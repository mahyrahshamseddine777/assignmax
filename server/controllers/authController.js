import { prisma } from "../db.js"
import bcrypt from "bcryptjs"
import { generateToken } from "../utils/generateToken.js";

export const register = async (req, res) => {
  const { username, email, password, theme } = req.body;

  // checking to see if username or password exists
   if (typeof username !== "string" || !username.trim() ||
       typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
     return res.status(400).json({ error: "Username and/or password of at least 8 characters are required" });
   }

  // password hash
  const salt = await bcrypt.genSalt(10);
  const hashPwd = await bcrypt.hash(password, salt);

  const user = await prisma.users.create({
    data: {
          username: username.trim(), email: email.trim().toLowerCase(), password: hashPwd, theme: theme
        },
  });
  const token = generateToken(user.id, user.username, user.email, user.theme, res);

  res.status(201).json({success: "User has been created"})
}

export const login = async (req, res) => {
  const { username, password } = req.body;

  if (typeof username !== "string" || typeof password !== "string") {
     return res.status(400).json({ error: "Username and password are required" });
  }

  //check if the user exists
  const user = await prisma.users.findUnique({
    where: { username: username.trim() },
  });

  // check to if the passsword is valid
  if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid username or password" });
  }

  // JWT token
  const token = generateToken(user.id, user.username, user.email, user.theme, res);
  res.status(200).json({ success: `User has been succesfully logged in` })
}

export const logout = async (req, res) => {
  // deletes token when use is logs out
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0)
  })
  res.status(201).json({success: "You have been logged out"})
}

export const updateTheme = async (req, res) => {
    const { user_id } = req.query;
  const { theme } = req.body;
  try {
    const update = await prisma.users.update({
      where: {
        id: Number(user_id),
      },
      data: {
        theme: theme,
      },
    })
    res.status(200).json(update);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
