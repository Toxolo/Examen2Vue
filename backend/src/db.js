import mysql from "mysql2/promise";

const config = {
    host: "localhost",
    user: "root",
    password: "root",
    database: "productes",
    port: 3306
};

// Funció que obri connexió, executa la callback, i la tanca
export async function withConnection(callback) {
    const connection = await mysql.createConnection(config);
    try {
        const result = await callback(connection);
        return result;
    } finally {
        await connection.end();
    }
}