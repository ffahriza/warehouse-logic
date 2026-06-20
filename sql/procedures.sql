USE inventory_system;

DELIMITER $$

DROP PROCEDURE IF EXISTS sp_stock_in$$
CREATE PROCEDURE sp_stock_in(
  IN p_transaction_date DATE,
  IN p_code VARCHAR(100),
  IN p_name VARCHAR(255),
  IN p_brand VARCHAR(100),
  IN p_qty INT,
  IN p_po_number VARCHAR(100),
  IN p_do_number VARCHAR(100),
  IN p_project VARCHAR(100),
  IN p_supplier VARCHAR(100),
  IN p_material_type ENUM('main', 'installation'),
  IN p_unit VARCHAR(50),
  IN p_category VARCHAR(100),
  IN p_user_id INT
)
BEGIN
  DECLARE v_catalog_id INT DEFAULT NULL;

  SELECT id INTO v_catalog_id
  FROM catalog
  WHERE code = p_code
  LIMIT 1;

  IF v_catalog_id IS NULL THEN
    INSERT INTO catalog (code, category, name, brand, stock_in, balance_stock, unit, created_by)
    VALUES (p_code, p_category, p_name, p_brand, p_qty, p_qty, COALESCE(p_unit, 'Unit'), p_user_id);

    SET v_catalog_id = LAST_INSERT_ID();
  ELSE
    UPDATE catalog
    SET name = p_name,
        brand = p_brand,
        category = p_category,
        unit = COALESCE(p_unit, unit),
        stock_in = stock_in + p_qty,
        balance_stock = balance_stock + p_qty,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_catalog_id;
  END IF;

  INSERT INTO stock_in (
    transaction_date, code, name, brand, qty, po_number, do_number,
    project, supplier, material_type, unit, category, catalog_id, created_by
  ) VALUES (
    p_transaction_date, p_code, p_name, p_brand, p_qty, p_po_number, p_do_number,
    p_project, p_supplier, p_material_type, COALESCE(p_unit, 'Unit'), p_category, v_catalog_id, p_user_id
  );

  INSERT INTO activity_log (user_id, action_type, table_name, record_id, description)
  VALUES (p_user_id, 'stock_in', 'stock_in', LAST_INSERT_ID(), CONCAT('Stock in: ', p_qty, ' ', COALESCE(p_unit, 'Unit'), ' of ', p_code, ' - ', p_name));
END$$

DROP PROCEDURE IF EXISTS sp_stock_out$$
CREATE PROCEDURE sp_stock_out(
  IN p_transaction_date DATE,
  IN p_catalog_id INT,
  IN p_qty INT,
  IN p_project VARCHAR(100),
  IN p_user_id INT
)
BEGIN
  DECLARE v_code VARCHAR(100);
  DECLARE v_name VARCHAR(255);
  DECLARE v_brand VARCHAR(100);
  DECLARE v_unit VARCHAR(50);
  DECLARE v_balance INT;

  SELECT code, name, brand, unit, balance_stock
  INTO v_code, v_name, v_brand, v_unit, v_balance
  FROM catalog
  WHERE id = p_catalog_id;

  IF v_code IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Catalog item not found';
  END IF;

  IF v_balance < p_qty THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock';
  END IF;

  UPDATE catalog
  SET stock_out = stock_out + p_qty,
      balance_stock = balance_stock - p_qty,
      updated_at = CURRENT_TIMESTAMP
  WHERE id = p_catalog_id;

  INSERT INTO stock_out (transaction_date, code, name, brand, qty, unit, project, catalog_id, created_by)
  VALUES (p_transaction_date, v_code, v_name, v_brand, p_qty, v_unit, p_project, p_catalog_id, p_user_id);

  INSERT INTO activity_log (user_id, action_type, table_name, record_id, description)
  VALUES (p_user_id, 'stock_out', 'stock_out', LAST_INSERT_ID(), CONCAT('Stock out: ', p_qty, ' ', v_unit, ' of ', v_code, ' - ', v_name));
END$$

DELIMITER ;
