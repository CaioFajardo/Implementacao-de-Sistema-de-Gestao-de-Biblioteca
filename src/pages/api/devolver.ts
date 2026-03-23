import fs from 'fs';
import path from 'path';
import type { NextApiRequest, NextApiResponse } from "next";

const filePath = path.join(process.cwd(), 'src', 'pages', 'api', 'bd.json');

export default function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ mensagem: 'Método não permitido' });
    }

    const jsonData = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(jsonData);

    const { emprestimoId } = req.body;

    if (!emprestimoId) {
        return res.status(400).json({ mensagem: 'emprestimoId é obrigatório' });
    }

    const emprestimo = data.emprestimos.find(
        (e: any) => e.id === emprestimoId && e.status === "ativo"
    );

    if (!emprestimo) {
        return res.status(404).json({ mensagem: 'Empréstimo ativo não encontrado' });
    }

    const livros = emprestimo.livrosIds.map((id: string) =>
        data.livros.find((l: any) => l.id === id)
    );

    if (livros.some((l: any) => !l)) {
        return res.status(404).json({ mensagem: 'Erro ao localizar livros do empréstimo' });
    }

    livros.forEach((livro: any) => {
        livro.qtdEmprestados = Math.max(0, livro.qtdEmprestados - 1);
    });

    emprestimo.status = "concluido";

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    return res.status(200).json({
        mensagem: 'Devolução realizada com sucesso'
    });
}