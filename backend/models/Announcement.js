const pool = require('../config/database');

class Announcement {
  static async create(data) {
    const { title, content, category, priority, postedBy } = data;
    const query = `
      INSERT INTO announcements (title, content, category, priority, posted_by, created_at)
      VALUES (?, ?, ?, ?, ?, NOW())
    `;
    const [result] = await pool.query(query, [title, content, category, priority || 'normal', postedBy]);
    return { id: result.insertId, ...data };
  }

  static async getAll(filters = {}) {
    let query = `
      SELECT a.*, u.fullName as postedByName
      FROM announcements a
      JOIN users u ON a.posted_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.category) {
      query += ' AND a.category = ?';
      params.push(filters.category);
    }
    if (filters.priority) {
      query += ' AND a.priority = ?';
      params.push(filters.priority);
    }

    query += ' ORDER BY a.pinned DESC, a.created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(parseInt(filters.limit));
    }

    const [rows] = await pool.query(query, params);
    return rows;
  }

  static async getById(id) {
    const query = `
      SELECT a.*, u.fullName as postedByName
      FROM announcements a
      JOIN users u ON a.posted_by = u.id
      WHERE a.id = ?
    `;
    const [rows] = await pool.query(query, [id]);
    return rows[0] || null;
  }

  static async update(id, data) {
    const { title, content, category, priority } = data;
    const query = `
      UPDATE announcements
      SET title = ?, content = ?, category = ?, priority = ?
      WHERE id = ?
    `;
    await pool.query(query, [title, content, category, priority, id]);
    return { id, ...data };
  }

  static async togglePin(id) {
    const query = `UPDATE announcements SET pinned = NOT pinned WHERE id = ?`;
    await pool.query(query, [id]);
    return { success: true };
  }

  static async delete(id) {
    await pool.query('DELETE FROM announcements WHERE id = ?', [id]);
    return { success: true };
  }

  static async getStats() {
    const query = `
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN category = 'placement_news' THEN 1 ELSE 0 END) as placementNews,
        SUM(CASE WHEN category = 'internship_alert' THEN 1 ELSE 0 END) as internshipAlerts,
        SUM(CASE WHEN category = 'event' THEN 1 ELSE 0 END) as events,
        SUM(CASE WHEN category = 'general' THEN 1 ELSE 0 END) as general,
        SUM(CASE WHEN pinned = 1 THEN 1 ELSE 0 END) as pinned
      FROM announcements
    `;
    const [rows] = await pool.query(query);
    return rows[0];
  }
}

module.exports = Announcement;
