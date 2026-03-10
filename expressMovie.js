 import dotenv from 'dotenv';
dotenv.config();


import express from 'express';
import pg from 'pg';
const { Pool } = pg;
const app = express();
const port = 3000


app.use(express.json());


const pool = new Pool({
  connectionString: `${process.env.DB_URL}`,
  ssl: {
    rejectUnauthorized: false
  }
  });


const initializeDatabase = async () => {
  console.log('Створюю таблицю movies...');
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS movies (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      director TEXT NOT NULL,
      release_year INTEGER,
      rating NUMERIC
    );
  `;

  try {
    await pool.query(createTableQuery);
    console.log('Таблиця готова');
  } catch (error) {
    console.error('Помилка створення таблиці:', error.message);
  }
};

app.get('/', (req, res) => {
  res.send('Вітаю! Доступні варіанти: GET /movies, POST /movies, PUT /movies/:id, DELETE /movies/:id');
});


app.get('/movies', async (req, res) => {
  try {
    const {rows} = await pool.query("SELECT * FROM movies");
    res.json({success: true, count: rows.length, data: rows});
  } catch (error) {
    res.status(500).json({error: error.message});
  }
});


app.post('/movies', async (req, res) => {
    try {
     await pool.query("Insert into movies (title, director, release_year, rating) values ($1, $2, $3, $4)", 
      [req.body.title, req.body.director, req.body.release_year, req.body.rating]);
     res.status(201).json({success: true, message: "Фільм додано"});
    } catch (error) {
      res.status(500).json({error: error.message});
    }
});


app.put('/movies/:id', async (req, res) => {
    const id = req.params.id;
    try {
      const result = await pool.query("update movies set rating = 9.0 where id = $1", [id]);
      if (result.rowCount === 0) {
        res.status(404).json({success: false, message: "Айді не знайдено"})
      } else {
        res.status(200).json({success: true, message: "Рейтинг оновлено"})
      }
    } catch (error) {
        res.status(500).json({error: error.message});
    }
});


app.delete('/movies/:id', async (req, res) => {
    const id = req.params.id;
    try {
      const result = await pool.query("delete from movies where id = $1", [id]);
      if (result.rowCount === 0) {
        res.status(404).json({success: false, message: "Айді не знайдено"})
      } else {
        res.status(200).json({success: true, message: "Фільм видалено"})
      }
    }  catch (error) {
        res.status(500).json({error: error.message});
    }
});

 

app.listen(port, async () => {
  await initializeDatabase();
  console.log(`Example app listening on port ${port}`);
});