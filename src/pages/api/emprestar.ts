import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { NextApiRequest, NextApiResponse } from "next";

const filePath = path.join(process.cwd(), 'src', 'pages', 'api', 'bd.json');

export default function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ mensagem: 'Método não permitido' });
    }

    const jsonData = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(jsonData);

    const { usuarioId, livrosIds } = req.body;

    if (!usuarioId || !livrosIds || !Array.isArray(livrosIds)) {
        return res.status(400).json({ mensagem: 'usuarioId e livrosIds são obrigatórios' });
    }

    const usuario = data.usuarios.find((u: any) => u.id === usuarioId);
    if (!usuario) {
        return res.status(404).json({ mensagem: 'Usuário não encontrado' });
    }

    const livros = livrosIds.map((id: string) =>
        data.livros.find((l: any) => l.id === id)
    );

    if (livros.some((l: any) => !l)) {
        return res.status(404).json({ mensagem: 'Um ou mais livros não foram encontrados' });
    }

    for (const livro of livros) {
        if (livro.quantidade <= livro.qtdEmprestados) {
            return res.status(400).json({
                mensagem: `Livro "${livro.titulo}" sem estoque disponível`
            });
        }
    }

    livros.forEach((livro: any) => {
        livro.qtdEmprestados += 1;
    });

    const novoEmprestimo = {
        id: uuidv4(),
        usuarioId,
        livrosIds,
        status: "ativo"
    };

    data.emprestimos.push(novoEmprestimo);

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    return res.status(200).json({
        mensagem: 'Empréstimo realizado com sucesso',
        emprestimo: novoEmprestimo
    });
}