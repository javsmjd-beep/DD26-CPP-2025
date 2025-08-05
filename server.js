const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const session = require('express-session');
const bcrypt = require('bcrypt');
const { Parser } = require('json2csv');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3003; // Cambiar a 3003

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
    secret: 'tu-clave-secreta-aqui',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 30 * 24 * 60 * 60 * 1000 } // 30 días
}));

// Inicializar base de datos
const db = new sqlite3.Database('app_data.db');

// Crear tablas
db.serialize(() => {
    // Tabla de usuarios
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de actividades
    db.run(`CREATE TABLE IF NOT EXISTS activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        activity_type TEXT NOT NULL,
        clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // Tabla de configuración de botones
    db.run(`CREATE TABLE IF NOT EXISTS button_config (
        id INTEGER PRIMARY KEY,
        instalacion_enabled BOOLEAN DEFAULT 1,
        apertura_enabled BOOLEAN DEFAULT 1,
        cierre_enabled BOOLEAN DEFAULT 1
    )`);

    // Insertar configuración inicial
    db.run(`INSERT OR IGNORE INTO button_config (id, instalacion_enabled, apertura_enabled, cierre_enabled) 
            VALUES (1, 1, 1, 1)`);
});

// Lista de usuarios
const usuarios = [
    '03-003_AJUSCO HUAYAMILPAS_M01',
    '03-005_ALTILLO (COND ALTILLO UNIVERSIDAD)_M01',
    '03-006_AMPLIACION CANDELARIA_M01',
    '03-007_ATLANTIDA_M01',
    '03-019_CHIMALISTAC_M01',
    '03-021_CIUDAD UNIVERSITARIA_M01',
    '03-022_COPILCO EL ALTO_M01',
    '03-023_COPILCO EL BAJO_M01',
    '03-024_COPILCO UNIVERSIDAD I_M01',
    '03-024_COPILCO UNIVERSIDAD I_M02',
    '03-035_CUADRANTE DE SAN FRANCISCO_M01',
    '03-037_DEL CARMEN_M01',
    '03-037_DEL CARMEN_M02',
    '03-038_DEL NIÑO JESUS (BARR)_M01',
    '03-041_EL CARACOL_M01',
    '03-046_EL ROSEDAL I_M01',
    '03-054_IMAN_M01',
    '03-055_IMAN 580 (U HAB)_M01',
    '03-059_INSURGENTES CUICUILCO_M01',
    '03-060_INTEGRACION LATINOAMERICANA (U HAB)_M01',
    '03-062_JARDINES DEL PEDREGAL_M01',
    '03-064_LA CANTERA (U HAB)_M01',
    '03-065_LA CONCEPCION (BARR)_M01',
    '03-078_PUEBLO DE LOS REYES HUEYTLILAC_M01',
    '03-078_PUEBLO DE LOS REYES HUEYTLILAC_M02',
    '03-078_PUEBLO DE LOS REYES HUEYTLILAC_M03',
    '03-082_ESTUDIANTES DE 1968 (NUEVA DIAZ ORDAZ)_M01',
    '03-083_OLIMPICA_M01',
    '03-084_BARRIO OXTOPULCO UNIVERSIDAD_M01',
    '03-085_PARQUE SAN ANDRES_M01',
    '03-087_PEDREGAL DE LA ZORRA_M01',
    '03-088_PEDREGAL DE SAN ANGEL (AMPL)_M01',
    '03-089_PEDREGAL DE SAN FRANCISCO (FRACC)_M01',
    '03-091_PEDREGAL DEL MAUREL_M01',
    '03-098_ROMERO DE TERREROS_M01',
    '03-099_ROMERO DE TERREROS (FRACC)_M01',
    '03-100_SAN DIEGO CHURUBUSCO_M01',
    '03-103_SAN LUCAS (BARR)_M01',
    '03-104_SAN MATEO (BARR)_M01',
    '03-106_SANTA CATARINA (BARR)_M01',
    '03-110_SANTA URSULA COYOACAN_M01',
    '03-114_VILLA COYOACAN_M01',
    '03-115_VILLA PANAMERICANA 1ERA. SECCION (U HAB)_M01',
    '03-116_VILLA PANAMERICANA 2DA. SECCION (U HAB)_M01',
    '03-117_VILLA PANAMERICANA 3ERA. SECCION (U HAB)_M01',
    '03-118_VILLA PANAMERICANA 4TA. SECCION (U HAB)_M01',
    '03-119_VILLA PANAMERICANA 5TA. SECCION (U HAB)_M01',
    '03-120_VILLA PANAMERICANA 6TA. SECCION (U HAB)_M01',
    '03-121_VILLA PANAMERICANA 7MA. SECCION (U HAB)_M01',
    '03-123_VILLAS DEL PEDREGAL (U HAB)_M01',
    '03-124_VISTAS DEL MAUREL (U HAB)_M01',
    '03-127_ADOLFO RUIZ CORTINES II_M01',
    '03-127_ADOLFO RUIZ CORTINES II_M02',
    '03-128_AJUSCO I_M01',
    '03-128_AJUSCO I_M02',
    '03-128_AJUSCO I_M03',
    '03-129_AJUSCO II_M01',
    '03-129_AJUSCO II_M02',
    '03-129_AJUSCO II_M03',
    '03-130_AJUSCO III_M01',
    '03-130_AJUSCO III_M02',
    '03-137_PEDREGAL DE SANTA URSULA III_M01',
    '03-137_PEDREGAL DE SANTA URSULA III_M02',
    '03-138_PEDREGAL DE SANTA URSULA IV_M01',
    '03-138_PEDREGAL DE SANTA URSULA IV_M02',
    '03-138_PEDREGAL DE SANTA URSULA IV_M03',
    '03-139_PEDREGAL DE STO DOMINGO I_M01',
    '03-139_PEDREGAL DE STO DOMINGO I_M02',
    '03-140_PEDREGAL DE STO DOMINGO II_M01',
    '03-140_PEDREGAL DE STO DOMINGO II_M02',
    '03-140_PEDREGAL DE STO DOMINGO II_M03',
    '03-141_PEDREGAL DE STO DOMINGO III_M01',
    '03-141_PEDREGAL DE STO DOMINGO III_M02',
    '03-142_PEDREGAL DE STO DOMINGO IV_M01',
    '03-142_PEDREGAL DE STO DOMINGO IV_M02',
    '03-143_PEDREGAL DE STO DOMINGO V_M01',
    '03-143_PEDREGAL DE STO DOMINGO V_M02',
    '03-143_PEDREGAL DE STO DOMINGO V_M03',
    '03-144_PEDREGAL DE STO DOMINGO VI_M01',
    '03-144_PEDREGAL DE STO DOMINGO VI_M02',
    '03-144_PEDREGAL DE STO DOMINGO VI_M03',
    '03-145_PEDREGAL DE STO DOMINGO VII_M01',
    '03-145_PEDREGAL DE STO DOMINGO VII_M02',
    '03-145_PEDREGAL DE STO DOMINGO VII_M03',
    '03-146_PEDREGAL DE STO DOMINGO VIII_M01',
    '03-146_PEDREGAL DE STO DOMINGO VIII_M02',
    '03-147_PEDREGAL DE STO DOMINGO IX_M01',
    '03-147_PEDREGAL DE STO DOMINGO IX_M02',
    '03-149_EL ROSEDAL II_M01',
    '03-151_MONTE DE PIEDAD I_M01',
    '03-154_ACASULCO UNIVERSIDAD_M01',
    '03-155_CENTRO URBANO (U HAB)_M01',
    '03-159_ROMERO DE TERREROS (COND)_M01',
    '03-161_COPILCO UNIVERSIDAD II_M01',
    '03-163_EL CARACOL BAJO_M01',
    '03-164_FOVISSSTE UNIVERSIDAD_M01',
    '03-166_LIBERTAD 100_M01',
    '03-167_MONTE DE PIEDAD II_M01'
];

// Insertar usuarios en la base de datos
db.serialize(() => {
    const stmt = db.prepare('INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)');
    usuarios.forEach(usuario => {
        // La contraseña es igual al usuario
        const hashedPassword = bcrypt.hashSync(usuario, 10);
        stmt.run(usuario, hashedPassword);
    });
    stmt.finalize();
});

// Middleware de autenticación
function requireAuth(req, res, next) {
    if (req.session.userId) {
        next();
    } else {
        res.redirect('/login');
    }
}

function requireAdmin(req, res, next) {
    if (req.session.isAdmin) {
        next();
    } else {
        res.status(403).json({ error: 'Acceso denegado' });
    }
}

// Rutas
app.get('/', (req, res) => {
    if (req.session.userId) {
        if (req.session.isAdmin) {
            res.redirect('/admin');
        } else {
            res.redirect('/dashboard');
        }
    } else {
        res.redirect('/login');
    }
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/dashboard', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/admin', requireAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// API Routes
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // Verificar si es admin
    if (username === 'admin' && password === 'admin123') {
        req.session.userId = 'admin';
        req.session.username = 'admin';
        req.session.isAdmin = true;
        return res.json({ success: true, isAdmin: true });
    }
    
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Error del servidor' });
        }
        
        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
        
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.isAdmin = false;
        res.json({ success: true, isAdmin: false });
    });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error al destruir sesión:', err);
            return res.status(500).json({ success: false, error: 'Error al cerrar sesión' });
        }
        res.json({ success: true });
    });
});

app.get('/api/user-info', requireAuth, (req, res) => {
    res.json({ 
        username: req.session.username,
        isAdmin: req.session.isAdmin 
    });
});

app.get('/api/button-config', requireAuth, (req, res) => {
    db.get('SELECT * FROM button_config WHERE id = 1', (err, config) => {
        if (err) {
            return res.status(500).json({ error: 'Error del servidor' });
        }
        res.json(config || { instalacion_enabled: 1, apertura_enabled: 1, cierre_enabled: 1 });
    });
});

app.get('/api/user-activities', requireAuth, (req, res) => {
    const userId = req.session.userId;
    db.all('SELECT * FROM activities WHERE user_id = ? ORDER BY clicked_at DESC', [userId], (err, activities) => {
        if (err) {
            return res.status(500).json({ error: 'Error del servidor' });
        }
        res.json(activities);
    });
});

app.post('/api/click-button', requireAuth, (req, res) => {
    const { buttonType } = req.body;
    const userId = req.session.userId;
    
    // Verificar si el botón está habilitado
    db.get('SELECT * FROM button_config WHERE id = 1', (err, config) => {
        if (err) {
            return res.status(500).json({ error: 'Error del servidor' });
        }
        
        const isEnabled = config[`${buttonType}_enabled`];
        if (!isEnabled) {
            return res.status(400).json({ error: 'Botón deshabilitado' });
        }
        
        // Verificar si ya hizo clic en este botón
        db.get('SELECT * FROM activities WHERE user_id = ? AND activity_type = ?', [userId, buttonType], (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Error del servidor' });
            }
            
            if (existing) {
                return res.status(400).json({ error: 'Ya has hecho clic en este botón' });
            }
            
            // Registrar la actividad
            db.run('INSERT INTO activities (user_id, activity_type) VALUES (?, ?)', [userId, buttonType], (err) => {
                if (err) {
                    return res.status(500).json({ error: 'Error del servidor' });
                }
                res.json({ success: true });
            });
        });
    });
});

// Rutas de administración
app.get('/api/admin/users', requireAdmin, (req, res) => {
    const query = `
        SELECT u.id, u.username,
               MAX(CASE WHEN a.activity_type = 'instalacion' THEN a.clicked_at END) as instalacion_time,
               MAX(CASE WHEN a.activity_type = 'apertura' THEN a.clicked_at END) as apertura_time,
               MAX(CASE WHEN a.activity_type = 'cierre' THEN a.clicked_at END) as cierre_time
        FROM users u
        LEFT JOIN activities a ON u.id = a.user_id
        GROUP BY u.id, u.username
        ORDER BY u.username
    `;
    
    db.all(query, (err, users) => {
        if (err) {
            return res.status(500).json({ error: 'Error del servidor' });
        }
        res.json(users);
    });
});

app.get('/api/admin/stats', requireAdmin, (req, res) => {
    const queries = {
        instalacion: 'SELECT COUNT(*) as count FROM activities WHERE activity_type = "instalacion"',
        apertura: 'SELECT COUNT(*) as count FROM activities WHERE activity_type = "apertura"',
        cierre: 'SELECT COUNT(*) as count FROM activities WHERE activity_type = "cierre"'
    };
    
    const stats = {};
    let completed = 0;
    
    Object.keys(queries).forEach(type => {
        db.get(queries[type], (err, result) => {
            if (!err) {
                stats[type] = result.count;
            }
            completed++;
            if (completed === 3) {
                res.json(stats);
            }
        });
    });
});

app.post('/api/admin/toggle-button', requireAdmin, (req, res) => {
    const { buttonType, enabled } = req.body;
    const column = `${buttonType}_enabled`;
    
    db.run(`UPDATE button_config SET ${column} = ? WHERE id = 1`, [enabled ? 1 : 0], (err) => {
        if (err) {
            return res.status(500).json({ error: 'Error del servidor' });
        }
        res.json({ success: true });
    });
});

app.get('/api/admin/detailed-report', requireAdmin, (req, res) => {
    const query = `
        SELECT u.username, a.activity_type, a.clicked_at
        FROM users u
        LEFT JOIN activities a ON u.id = a.user_id
        ORDER BY u.username, a.clicked_at
    `;
    
    db.all(query, (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Error del servidor' });
        }
        res.json(data);
    });
});

app.get('/api/admin/download-report', requireAdmin, (req, res) => {
    const query = `
        SELECT u.username, a.activity_type, a.clicked_at
        FROM users u
        LEFT JOIN activities a ON u.id = a.user_id
        ORDER BY u.username, a.clicked_at
    `;
    
    db.all(query, (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Error del servidor' });
        }
        
        try {
            const parser = new Parser();
            const csv = parser.parse(data);
            
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=reporte_actividades.csv');
            res.send(csv);
        } catch (error) {
            res.status(500).json({ error: 'Error generando el reporte' });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});