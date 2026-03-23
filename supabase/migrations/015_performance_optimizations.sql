-- Migration: Performance Optimizations for Browse Listings
-- Description: Add indexes and optimize queries for guest user browsing

-- ============================================
-- INDEXES FOR EQUIPMENT TABLE
-- ============================================

-- Index for category filtering (most common filter)
CREATE INDEX IF NOT EXISTS idx_equipment_category 
ON equipment(category) 
WHERE is_active = true AND verification_status = 'verified';

-- Index for availability filtering
CREATE INDEX IF NOT EXISTS idx_equipment_available 
ON equipment(is_available) 
WHERE is_active = true AND verification_status = 'verified';

-- Index for location-based searches
CREATE INDEX IF NOT EXISTS idx_equipment_location 
ON equipment(city, region) 
WHERE is_active = true AND verification_status = 'verified';

-- Index for price range filtering
CREATE INDEX IF NOT EXISTS idx_equipment_price 
ON equipment(price_per_day) 
WHERE is_active = true AND verification_status = 'verified';

-- Composite index for common query patterns
CREATE INDEX IF NOT EXISTS idx_equipment_browse 
ON equipment(category, is_available, price_per_day, created_at DESC) 
WHERE is_active = true AND verification_status = 'verified';

-- Full-text search index for title and description
CREATE INDEX IF NOT EXISTS idx_equipment_search 
ON equipment USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Index for vendor lookups
CREATE INDEX IF NOT EXISTS idx_equipment_vendor 
ON equipment(vendor_id, created_at DESC);

-- ============================================
-- MATERIALIZED VIEW FOR EQUIPMENT WITH RATINGS
-- ============================================

-- Create materialized view for faster equipment browsing with pre-calculated ratings
CREATE MATERIALIZED VIEW IF NOT EXISTS equipment_browse_view AS
SELECT 
  e.id,
  e.vendor_id,
  e.title,
  e.description,
  e.category,
  e.subcategory,
  e.price_per_day,
  e.images,
  e.city,
  e.region,
  e.is_available,
  e.with_driver,
  e.created_at,
  e.updated_at,
  p.full_name as vendor_name,
  p.business_name as vendor_business_name,
  p.avatar_url as vendor_avatar,
  p.average_rating as vendor_rating,
  COALESCE(AVG(r.rating), 0) as equipment_rating,
  COUNT(r.id) as review_count
FROM equipment e
LEFT JOIN profiles p ON e.vendor_id = p.id
LEFT JOIN reviews r ON e.id = r.equipment_id
WHERE e.is_active = true 
  AND e.verification_status = 'verified'
GROUP BY 
  e.id, e.vendor_id, e.title, e.description, e.category, e.subcategory,
  e.price_per_day, e.images, e.city, e.region, e.is_available, 
  e.with_driver, e.created_at, e.updated_at,
  p.full_name, p.business_name, p.avatar_url, p.average_rating;

-- Index on materialized view
CREATE INDEX IF NOT EXISTS idx_equipment_browse_view_category 
ON equipment_browse_view(category);

CREATE INDEX IF NOT EXISTS idx_equipment_browse_view_location 
ON equipment_browse_view(city, region);

CREATE INDEX IF NOT EXISTS idx_equipment_browse_view_price 
ON equipment_browse_view(price_per_day);

-- ============================================
-- FUNCTION TO REFRESH MATERIALIZED VIEW
-- ============================================

-- Function to refresh the materialized view
CREATE OR REPLACE FUNCTION refresh_equipment_browse_view()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY equipment_browse_view;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- TRIGGER TO AUTO-REFRESH VIEW
-- ============================================

-- Function to schedule view refresh
CREATE OR REPLACE FUNCTION schedule_equipment_view_refresh()
RETURNS trigger AS $$
BEGIN
  -- Refresh view after equipment changes
  -- In production, you might want to use pg_cron or debounce this
  PERFORM refresh_equipment_browse_view();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger on equipment table (commented out for now - can cause performance issues)
-- Uncomment if you want auto-refresh, or use pg_cron for scheduled refreshes
-- CREATE TRIGGER trigger_refresh_equipment_view
-- AFTER INSERT OR UPDATE OR DELETE ON equipment
-- FOR EACH STATEMENT
-- EXECUTE FUNCTION schedule_equipment_view_refresh();

-- ============================================
-- OPTIMIZED SEARCH FUNCTION
-- ============================================

-- Fast search function for guest users
CREATE OR REPLACE FUNCTION search_equipment_fast(
  search_text TEXT DEFAULT NULL,
  filter_category TEXT DEFAULT NULL,
  filter_city TEXT DEFAULT NULL,
  filter_region TEXT DEFAULT NULL,
  min_price DECIMAL DEFAULT NULL,
  max_price DECIMAL DEFAULT NULL,
  available_only BOOLEAN DEFAULT true,
  limit_count INTEGER DEFAULT 50,
  offset_count INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  vendor_id UUID,
  title TEXT,
  description TEXT,
  category TEXT,
  subcategory TEXT,
  price_per_day DECIMAL,
  images TEXT[],
  city TEXT,
  region TEXT,
  is_available BOOLEAN,
  with_driver BOOLEAN,
  vendor_name TEXT,
  vendor_business_name TEXT,
  vendor_avatar TEXT,
  vendor_rating DECIMAL,
  equipment_rating DECIMAL,
  review_count BIGINT,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ebv.id,
    ebv.vendor_id,
    ebv.title,
    ebv.description,
    ebv.category,
    ebv.subcategory,
    ebv.price_per_day,
    ebv.images,
    ebv.city,
    ebv.region,
    ebv.is_available,
    ebv.with_driver,
    ebv.vendor_name,
    ebv.vendor_business_name,
    ebv.vendor_avatar,
    ebv.vendor_rating,
    ebv.equipment_rating,
    ebv.review_count,
    ebv.created_at
  FROM equipment_browse_view ebv
  WHERE 
    (search_text IS NULL OR 
     ebv.title ILIKE '%' || search_text || '%' OR 
     ebv.description ILIKE '%' || search_text || '%')
    AND (filter_category IS NULL OR filter_category = 'all' OR ebv.category = filter_category)
    AND (filter_city IS NULL OR ebv.city = filter_city)
    AND (filter_region IS NULL OR ebv.region = filter_region)
    AND (min_price IS NULL OR ebv.price_per_day >= min_price)
    AND (max_price IS NULL OR ebv.price_per_day <= max_price)
    AND (NOT available_only OR ebv.is_available = true)
  ORDER BY ebv.created_at DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Grant execute permission to authenticated and anon users
GRANT EXECUTE ON FUNCTION search_equipment_fast TO authenticated, anon;

-- ============================================
-- RLS POLICY FOR GUEST BROWSING
-- ============================================

-- Allow anonymous users to view verified equipment
CREATE POLICY "Allow anonymous users to browse equipment"
ON equipment FOR SELECT
TO anon
USING (
  is_active = true AND 
  verification_status = 'verified'
);

-- ============================================
-- STATISTICS AND QUERY PLANNING
-- ============================================

-- Analyze tables for better query planning
ANALYZE equipment;
ANALYZE profiles;
ANALYZE reviews;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON MATERIALIZED VIEW equipment_browse_view IS 
'Optimized view for equipment browsing with pre-calculated ratings and vendor info';

COMMENT ON FUNCTION search_equipment_fast IS 
'Fast search function for guest users with multiple filters';

COMMENT ON FUNCTION refresh_equipment_browse_view IS 
'Manually refresh the equipment browse materialized view';
