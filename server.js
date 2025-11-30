const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const db = new sqlite3.Database('./refashion.db', (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite.');
    initDatabase();
  }
});

function initDatabase() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS empresas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      cnpj TEXT UNIQUE,
      email TEXT NOT NULL,
      telefone TEXT,
      endereco TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS coletas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      empresa_id INTEGER NOT NULL,
      quantidade_kg REAL NOT NULL,
      data_coleta DATE NOT NULL,
      tipo_material TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (empresa_id) REFERENCES empresas(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS selos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      empresa_id INTEGER NOT NULL,
      nivel TEXT NOT NULL,
      quantidade_total_kg REAL DEFAULT 0,
      data_emissao DATE NOT NULL,
      validade DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (empresa_id) REFERENCES empresas(id)
    )`);
  });
}

function calcularNivel(quantidadeKg) {
  if (quantidadeKg >= 1000) return 'Ouro';
  if (quantidadeKg >= 500) return 'Prata';
  if (quantidadeKg >= 100) return 'Bronze';
  return 'Iniciante';
}

app.get('/api/empresas', (req, res) => {
  db.all('SELECT * FROM empresas ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/empresas', (req, res) => {
  const { nome, cnpj, email, telefone, endereco } = req.body;
  
  if (!nome || !email) {
    res.status(400).json({ error: 'Nome e email são obrigatórios' });
    return;
  }

  db.run(
    'INSERT INTO empresas (nome, cnpj, email, telefone, endereco) VALUES (?, ?, ?, ?, ?)',
    [nome, cnpj || null, email, telefone || null, endereco || null],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, nome, cnpj, email, telefone, endereco });
    }
  );
});

app.post('/api/coletas', (req, res) => {
  const { empresa_id, quantidade_kg, data_coleta, tipo_material } = req.body;
  
  if (!empresa_id || !quantidade_kg || !data_coleta) {
    res.status(400).json({ error: 'empresa_id, quantidade_kg e data_coleta são obrigatórios' });
    return;
  }

  db.run(
    'INSERT INTO coletas (empresa_id, quantidade_kg, data_coleta, tipo_material) VALUES (?, ?, ?, ?)',
    [empresa_id, quantidade_kg, data_coleta, tipo_material || null],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      atualizarSelo(empresa_id);
      
      res.json({ id: this.lastID, empresa_id, quantidade_kg, data_coleta, tipo_material });
    }
  );
});

function atualizarSelo(empresa_id) {
  db.get(
    'SELECT SUM(quantidade_kg) as total FROM coletas WHERE empresa_id = ?',
    [empresa_id],
    (err, row) => {
      if (err) {
        console.error('Erro ao calcular total:', err);
        return;
      }

      const totalKg = row.total || 0;
      const nivel = calcularNivel(totalKg);

      db.get('SELECT * FROM selos WHERE empresa_id = ? ORDER BY created_at DESC LIMIT 1', [empresa_id], (err, seloExistente) => {
        if (err) {
          console.error('Erro ao verificar selo:', err);
          return;
        }

        if (seloExistente) {
          db.run(
            'UPDATE selos SET nivel = ?, quantidade_total_kg = ?, data_emissao = CURRENT_DATE WHERE id = ?',
            [nivel, totalKg, seloExistente.id]
          );
        } else {
          db.run(
            'INSERT INTO selos (empresa_id, nivel, quantidade_total_kg, data_emissao) VALUES (?, ?, ?, CURRENT_DATE)',
            [empresa_id, nivel, totalKg]
          );
        }
      });
    }
  );
}

app.get('/api/empresas/:id/estatisticas', (req, res) => {
  const empresaId = req.params.id;

  db.get(
    `SELECT 
      e.*,
      COALESCE(SUM(c.quantidade_kg), 0) as total_reciclado_kg,
      COUNT(c.id) as total_coletas
    FROM empresas e
    LEFT JOIN coletas c ON e.id = c.empresa_id
    WHERE e.id = ?
    GROUP BY e.id`,
    [empresaId],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(404).json({ error: 'Empresa não encontrada' });
        return;
      }

      const nivel = calcularNivel(row.total_reciclado_kg);
      res.json({
        ...row,
        nivel_selo: nivel
      });
    }
  );
});

app.get('/api/empresas/:id/selo', (req, res) => {
  const empresaId = req.params.id;

  db.get(
    `SELECT s.*, e.nome as empresa_nome 
     FROM selos s
     JOIN empresas e ON s.empresa_id = e.id
     WHERE s.empresa_id = ?
     ORDER BY s.created_at DESC
     LIMIT 1`,
    [empresaId],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        db.get(
          'SELECT SUM(quantidade_kg) as total FROM coletas WHERE empresa_id = ?',
          [empresaId],
          (err, coletaRow) => {
            if (err) {
              res.status(500).json({ error: err.message });
              return;
            }
            const totalKg = coletaRow?.total || 0;
            const nivel = calcularNivel(totalKg);
            res.json({
              nivel,
              quantidade_total_kg: totalKg,
              empresa_id: empresaId
            });
          }
        );
        return;
      }
      res.json(row);
    }
  );
});

app.get('/api/coletas', (req, res) => {
  db.all(
    `SELECT c.*, e.nome as empresa_nome 
     FROM coletas c
     JOIN empresas e ON c.empresa_id = e.id
     ORDER BY c.data_coleta DESC`,
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    }
  );
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Conexão com banco de dados fechada.');
    process.exit(0);
  });
});


