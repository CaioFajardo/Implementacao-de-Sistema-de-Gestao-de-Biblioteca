import fs from 'fs';
import path from 'path';
import type { NextApiRequest, NextApiResponse } from "next";

const filePath = path.join(process.cwd(), 'src', 'pages', 'api', 'bd.json');

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
    const jsonData = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(jsonData);

    res.status(200).json({ usuarios: data.usuarios });
}