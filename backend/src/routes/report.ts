import express from 'express';
import { assessments } from '../data/data';
import { assessmentConfigs } from '../config/assessments';
import { resolvePath } from '../utils/jsonPathResolver';
import { buildHtmlreport } from '../templates/reportTemplate';
import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { authMiddleware } from '../middleware/authMiddleware';

const router = express.Router();
const usersFile = path.join(__dirname, '..', '..', 'data', 'users.json');

function readUsers() {
    if(!fs.existsSync(usersFile)) {
        return [];
    }
    return JSON.parse(fs.readFileSync(usersFile, 'utf-8'));
}

router.get('/assessments', authMiddleware as any, (req, res) => {
    try {
        res.json(assessments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch assessments' });
    }
});

router.get('/me', authMiddleware as any, (req, res) => {
    try {
        // Get the token from the authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Invalid token' });
        }

        const token = authHeader.substring(7);
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'change_this_secret');

        // Find the user in the users file
        const users = readUsers();
        const user = users.find((u: any) => u.id === decoded.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Return user data without the password hash
        // Extract first name from email (before @) and capitalize it
        const emailParts = user.email.split('@');
        const emailName = emailParts[0];
        const firstName = emailName.charAt(0).toUpperCase() + emailName.slice(1).toLowerCase();

        const userData = {
            id: user.id,
            email: user.email,
            firstName: firstName,
            lastName: 'User',
            role: 'practitioner'
        };

        res.json(userData);
    } catch (error) {
        console.error(error);
        res.status(401).json({ error: 'Invalid token' });
    }
});

router.post('/generate-report', authMiddleware as any, async (req, res) => {
    const { session_id } = req.body;
    if(!session_id) {
        return res.status(400).json({ error: 'Session ID is required' });
    }
    const record = assessments.find((a: any) => a.session_id === session_id);
    if(!record) {
        return res.status(404).json({ error: 'Session not found' });
    }
    const cfg = assessmentConfigs[record.assessment_id];
    if(!cfg) {
        return res.status(400).json({ error: 'no config for assessment_id: ' + record.assessment_id });
    }

    const resolvedSections = cfg.sections.map((s: any) => ({
        title: s.title,
        fields: s.fields.map((f: any) => ({
            label: f.label,
            value: resolvePath(record, f.path)
        }))
    }));

    const html = buildHtmlreport(cfg.title || 'Assessment Report', resolvedSections);

    try {
        const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        const reportsDir = path.join(__dirname, '..', '..', 'reports');
        if(!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        const outPath = path.join(reportsDir, `${session_id}.pdf`);
        await page.pdf({ path: outPath, format: 'A4', printBackground: true });
        await browser.close();
        return res.json({ success: true, path: outPath });
    } catch(e) {
        console.error(e);
        return res.status(500).json({ error: 'Failed to generate report', detail: (e as any).message });
    }
});

export default router;