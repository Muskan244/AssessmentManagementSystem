import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';

const router = express.Router();
const usersFile = path.join(__dirname, '..', '..', 'data', 'users.json');
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

function readUsers() {
    if(!fs.existsSync(usersFile)) {
        return [];
    }
    return JSON.parse(fs.readFileSync(usersFile, 'utf-8'));
}

function writeUsers(users: any[]) {
    fs.mkdirSync(path.dirname(usersFile), { recursive: true });
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

router.post('/signup', async (req, res) => {
    const { email, password } = req.body;
    if(!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    const users = readUsers();
    if(users.find((u: any) => u.email === email)) {
        return res.status(409).json({ error: 'User already exists' });
    }
    const hash = await bcrypt.hash(password, 10);
    const newUser = { id: Date.now().toString(), email, passwordHash: hash };
    users.push(newUser);
    writeUsers(users);
    const token = jwt.sign({ id: newUser.id, email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if(!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    const users = readUsers();
    const user = users.find((u: any) => u.email === email);
    if(!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if(!ok) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
});

export default router;