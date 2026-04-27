-- 迁移脚本: 添加 is_favorite 列到 images 表
-- 用于收藏功能

DO $$
BEGIN
    -- 检查列是否存在，如果不存在则添加
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'images'
        AND column_name = 'is_favorite'
    ) THEN
        ALTER TABLE images ADD COLUMN is_favorite BOOLEAN DEFAULT FALSE;
        RAISE NOTICE 'Added is_favorite column to images table';
    ELSE
        RAISE NOTICE 'is_favorite column already exists';
    END IF;
END $$;

-- 创建索引以优化收藏查询
CREATE INDEX IF NOT EXISTS idx_images_is_favorite ON images(is_favorite);
