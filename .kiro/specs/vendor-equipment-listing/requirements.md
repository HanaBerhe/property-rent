# Requirements Document: Vendor Equipment Listing

## Introduction

This document specifies the requirements for the vendor equipment listing feature in Ethioz Rent, an equipment rental platform for Ethiopia. The feature enables vendors to register, list their equipment with comprehensive details, and have their listings verified by administrators before becoming publicly available. This formalizes the existing implementation in UC-12 (Register as Vendor) and UC-13 (Add Listing) while identifying gaps and improvements.

## Glossary

- **System**: The Ethioz Rent equipment rental platform
- **Vendor**: A user who lists equipment for rent on the platform
- **Customer**: A user who rents equipment from vendors
- **Corporate**: An organizational user who makes bulk equipment rentals
- **Equipment**: Any rentable item including vehicles, construction machinery, field equipment, and trucks
- **Listing**: A published equipment entry with details, pricing, and availability
- **Admin**: A platform administrator who verifies vendors and equipment
- **Verification_Status**: The approval state of a vendor or equipment (pending, verified, rejected)
- **TIN**: Tax Identification Number issued by Ethiopian authorities
- **OTP**: One-Time Password used for contact verification
- **Security_Deposit**: Refundable amount required from renters before equipment use
- **Driver_Option**: Optional service where equipment is provided with a professional operator

## Requirements

### Requirement 1: Vendor Registration

**User Story:** As a prospective vendor, I want to register an account with my business information, so that I can list equipment for rent on the platform.

#### Acceptance Criteria

1. WHEN a user selects the vendor role during registration, THE System SHALL require business name as a mandatory field
2. WHEN a vendor provides a TIN number, THE System SHALL validate it as a 10-digit numeric value
3. WHEN a vendor registration is submitted, THE System SHALL send an OTP to the provided contact method for verification
4. WHEN a vendor completes OTP verification, THE System SHALL create a profile with verification_status set to 'pending'
5. THE System SHALL store vendor business information including business_name and tin_number in the profiles table
6. WHEN a vendor registers without a TIN number, THE System SHALL accept the registration and mark TIN as optional
7. WHEN a vendor provides contact information, THE System SHALL validate it as either a valid Ethiopian phone number or email address

### Requirement 2: Equipment Listing Creation

**User Story:** As a vendor, I want to create detailed equipment listings with specifications, pricing, and media, so that customers can find and rent my equipment.

#### Acceptance Criteria

1. WHEN a vendor creates a listing, THE System SHALL require title, category, daily price, and location as mandatory fields
2. WHEN a vendor uploads images, THE System SHALL accept up to 5 photos and store them in the equipment-images storage bucket
3. WHEN a vendor uploads documents, THE System SHALL store them in the equipment-documents storage bucket
4. WHEN a vendor specifies pricing, THE System SHALL accept daily rate as required and weekly/monthly rates as optional
5. WHEN weekly or monthly rates are not provided, THE System SHALL calculate them as 7 × daily rate and 30 × daily rate respectively
6. WHEN a vendor provides GPS coordinates, THE System SHALL store them as latitude, longitude, and PostGIS geography point
7. WHEN a vendor creates a listing, THE System SHALL set verification_status to 'pending' and is_active to true
8. THE System SHALL store equipment specifications including brand, model, year, and condition
9. THE System SHALL accept condition values of 'excellent', 'good', or 'fair'
10. WHEN a vendor adds features, THE System SHALL store them as a JSONB array in the features field

### Requirement 3: Equipment Category Management

**User Story:** As a vendor, I want to categorize my equipment accurately, so that customers can find it through appropriate searches.

#### Acceptance Criteria

1. THE System SHALL support predefined categories: car, construction_machinery, field_equipment, truck, and other
2. WHEN a vendor selects 'other' category, THE System SHALL allow entry of a custom category name
3. WHEN a vendor selects a category, THE System SHALL store it in the equipment category field
4. THE System SHALL display category options in a dropdown menu with clear descriptions

### Requirement 4: Driver/Operator Service Option

**User Story:** As a vendor, I want to offer equipment with a professional driver or operator, so that I can provide full-service rentals.

#### Acceptance Criteria

1. WHEN a vendor enables the driver option, THE System SHALL set with_driver to true
2. WHEN the driver option is enabled, THE System SHALL require driver_cost_per_day as a mandatory numeric field
3. WHEN the driver option is disabled, THE System SHALL set driver_cost_per_day to 0
4. THE System SHALL store driver option settings in the equipment table

### Requirement 5: Location and GPS Integration

**User Story:** As a vendor, I want to specify equipment location with GPS coordinates, so that customers can find equipment near them.

#### Acceptance Criteria

1. WHEN a vendor enters a location, THE System SHALL accept a text address as input
2. WHEN a vendor requests current location, THE System SHALL request device location permissions
3. WHEN location permissions are granted, THE System SHALL retrieve GPS coordinates and reverse geocode to a readable address
4. WHEN GPS coordinates are obtained, THE System SHALL store latitude, longitude, and PostGIS geography point
5. THE System SHALL extract city from the address and store it in the city field
6. WHEN reverse geocoding succeeds, THE System SHALL format the address as "street, city, region, country"
7. WHEN reverse geocoding fails, THE System SHALL display coordinates as "Lat: X.XXXX, Long: Y.YYYY"

### Requirement 6: Document Upload and Validation

**User Story:** As a vendor, I want to upload ownership proof and legal documents, so that I can verify my equipment legitimacy.

#### Acceptance Criteria

1. WHEN a vendor uploads documents, THE System SHALL accept image files as document format
2. WHEN documents are uploaded, THE System SHALL store them in the equipment-documents storage bucket with path user_{vendor_id}
3. THE System SHALL store document URLs as a text array in the equipment documents field
4. WHEN a document upload fails, THE System SHALL log the error and continue processing remaining documents
5. THE System SHALL allow vendors to remove uploaded documents before submission

### Requirement 7: Pricing Flexibility

**User Story:** As a vendor, I want to set different rates for daily, weekly, and monthly rentals, so that I can offer discounts for longer rental periods.

#### Acceptance Criteria

1. WHEN a vendor enters daily rate, THE System SHALL validate it as a positive decimal number
2. WHEN a vendor enters weekly rate, THE System SHALL validate it as a positive decimal number
3. WHEN a vendor enters monthly rate, THE System SHALL validate it as a positive decimal number
4. WHEN a vendor specifies a security deposit, THE System SHALL validate it as a non-negative decimal number
5. WHEN no security deposit is specified, THE System SHALL default it to 0
6. THE System SHALL store all pricing values with 2 decimal precision

### Requirement 8: Equipment Specifications

**User Story:** As a vendor, I want to provide detailed equipment specifications, so that customers can make informed rental decisions.

#### Acceptance Criteria

1. WHEN a vendor enters brand, THE System SHALL accept it as optional text
2. WHEN a vendor enters model, THE System SHALL accept it as optional text
3. WHEN a vendor enters year, THE System SHALL validate it as a 4-digit integer
4. WHEN a vendor selects condition, THE System SHALL accept only 'excellent', 'good', or 'fair'
5. THE System SHALL default condition to 'good' if not specified
6. THE System SHALL store all specifications in the equipment table

### Requirement 9: Features and Amenities

**User Story:** As a vendor, I want to specify equipment features and amenities, so that customers know what is included.

#### Acceptance Criteria

1. THE System SHALL provide predefined amenities: Wifi, Parking, Security, Operator Included, Fuel Included, Insurance, GPS, Maintenance
2. WHEN a vendor selects amenities, THE System SHALL allow multiple selections
3. WHEN a vendor adds a custom amenity, THE System SHALL validate it as non-empty text
4. WHEN a custom amenity is added, THE System SHALL append it to the amenities list
5. THE System SHALL store all amenities in the equipment features JSONB field
6. WHEN a vendor removes an amenity, THE System SHALL remove it from the list

### Requirement 10: Admin Verification Workflow

**User Story:** As an administrator, I want to verify vendor accounts and equipment listings, so that I can ensure platform quality and legitimacy.

#### Acceptance Criteria

1. WHEN a vendor completes registration, THE System SHALL set profile verification_status to 'pending'
2. WHEN a vendor creates an equipment listing, THE System SHALL set equipment verification_status to 'pending'
3. WHEN an admin verifies equipment, THE System SHALL update verification_status to 'verified' and record verified_at timestamp
4. WHEN an admin verifies equipment, THE System SHALL record the admin's user ID in verified_by field
5. WHEN equipment verification_status is 'pending', THE System SHALL exclude it from public search results
6. WHEN equipment verification_status is 'verified', THE System SHALL include it in public search results
7. THE System SHALL allow admins to retrieve all pending equipment with vendor details
8. WHEN an admin rejects equipment, THE System SHALL set verification_status to 'rejected' and allow verification_notes

### Requirement 11: Image Upload and Management

**User Story:** As a vendor, I want to upload multiple equipment photos, so that customers can see what they are renting.

#### Acceptance Criteria

1. WHEN a vendor uploads an image, THE System SHALL request media library permissions
2. WHEN permissions are granted, THE System SHALL allow image selection from device gallery
3. WHEN an image is selected, THE System SHALL compress it to 0.7 quality
4. WHEN an image is uploaded, THE System SHALL store it in equipment-images storage bucket with path user_{vendor_id}
5. THE System SHALL limit image uploads to 5 photos per listing
6. WHEN the image limit is reached, THE System SHALL hide the add image button
7. WHEN a vendor removes an image, THE System SHALL remove it from the local images array
8. THE System SHALL designate the first uploaded image as the cover photo
9. WHEN image upload fails, THE System SHALL log the error and continue processing remaining images

### Requirement 12: Listing Submission and Feedback

**User Story:** As a vendor, I want clear feedback when submitting listings, so that I know the status of my submission.

#### Acceptance Criteria

1. WHEN required fields are missing, THE System SHALL display an alert specifying which fields are required
2. WHEN a vendor is not authenticated, THE System SHALL display an authentication error with option to navigate to login
3. WHEN listing submission is in progress, THE System SHALL display a loading indicator and disable the submit button
4. WHEN listing submission succeeds, THE System SHALL display a success message indicating pending admin approval
5. WHEN listing submission succeeds, THE System SHALL navigate the vendor back to the previous screen
6. WHEN listing submission fails, THE System SHALL display an error message with failure details
7. THE System SHALL add the new listing to the local Redux store upon successful submission

### Requirement 13: Equipment Availability Management

**User Story:** As a vendor, I want to control equipment availability, so that I can temporarily make equipment unavailable without deleting the listing.

#### Acceptance Criteria

1. WHEN equipment is created, THE System SHALL set is_available to true by default
2. WHEN a vendor toggles availability, THE System SHALL update the is_available field
3. WHEN equipment is_available is false, THE System SHALL exclude it from customer search results
4. WHEN equipment is_available is true and verification_status is 'verified', THE System SHALL include it in search results
5. THE System SHALL maintain the listing in the database regardless of availability status

### Requirement 14: Vendor Equipment Retrieval

**User Story:** As a vendor, I want to view all my equipment listings, so that I can manage my inventory.

#### Acceptance Criteria

1. WHEN a vendor requests their equipment, THE System SHALL retrieve all equipment where vendor_id matches the vendor's user ID
2. THE System SHALL order vendor equipment by created_at in descending order
3. THE System SHALL include equipment regardless of verification_status or is_available state
4. THE System SHALL return equipment with all fields including specifications, pricing, and media URLs

### Requirement 15: Equipment Search and Filtering

**User Story:** As a customer, I want to search and filter equipment, so that I can find equipment that meets my needs.

#### Acceptance Criteria

1. WHEN a customer searches equipment, THE System SHALL only return equipment where is_active is true and verification_status is 'verified'
2. WHEN a category filter is applied, THE System SHALL return only equipment matching that category
3. WHEN a city filter is applied, THE System SHALL return only equipment in that city
4. WHEN a price range filter is applied, THE System SHALL return only equipment where price_per_day is within the range
5. WHEN a driver filter is applied, THE System SHALL return only equipment where with_driver matches the filter value
6. WHEN a search term is provided, THE System SHALL search in both title and description fields using case-insensitive matching
7. THE System SHALL support sorting by created_at, price_per_day, or average_rating
8. THE System SHALL default to descending order by created_at if no sort is specified

### Requirement 16: Equipment Detail Retrieval

**User Story:** As a customer, I want to view complete equipment details including vendor information and reviews, so that I can make informed rental decisions.

#### Acceptance Criteria

1. WHEN a customer requests equipment details, THE System SHALL retrieve the equipment by ID
2. THE System SHALL include vendor profile information: full_name, business_name, phone, email, avatar_url, city, region, member_since
3. THE System SHALL include all equipment reviews with rating, review_text, created_at, and reviewer information
4. THE System SHALL include reviewer full_name and avatar_url for each review
5. WHEN equipment is not found, THE System SHALL return an error

### Requirement 17: Location-Based Search

**User Story:** As a customer, I want to find equipment near my location, so that I can minimize transportation costs.

#### Acceptance Criteria

1. WHEN a customer searches by location, THE System SHALL accept latitude, longitude, and radius in kilometers
2. THE System SHALL use PostGIS geography functions to calculate distance
3. THE System SHALL return equipment within the specified radius sorted by distance
4. THE System SHALL default to 50km radius if not specified
5. WHEN location search fails, THE System SHALL return an error message

### Requirement 18: Equipment Soft Delete

**User Story:** As a vendor, I want to delete equipment listings, so that I can remove equipment I no longer want to rent.

#### Acceptance Criteria

1. WHEN a vendor deletes equipment, THE System SHALL set is_active to false
2. THE System SHALL maintain the equipment record in the database
3. WHEN equipment is_active is false, THE System SHALL exclude it from all search results
4. THE System SHALL allow vendors to delete only their own equipment

### Requirement 19: Document Storage Security

**User Story:** As a platform administrator, I want equipment documents stored securely, so that vendor information is protected.

#### Acceptance Criteria

1. WHEN documents are uploaded, THE System SHALL store them in a dedicated equipment-documents storage bucket
2. THE System SHALL organize documents by vendor using path prefix user_{vendor_id}
3. THE System SHALL generate public URLs for uploaded documents
4. THE System SHALL allow upsert operations to replace existing documents with the same name
5. THE System SHALL set content type to image/jpeg for uploaded documents

### Requirement 20: Vendor Profile Verification

**User Story:** As an administrator, I want to verify vendor profiles before they can list equipment, so that I can ensure vendor legitimacy.

#### Acceptance Criteria

1. WHEN a vendor profile is created, THE System SHALL set verification_status to 'pending'
2. WHEN an admin verifies a vendor profile, THE System SHALL update verification_status to 'verified' and record verified_at timestamp
3. WHEN an admin verifies a vendor profile, THE System SHALL record the admin's user ID in verified_by field
4. THE System SHALL allow vendors to create listings regardless of profile verification_status
5. THE System SHALL display vendor verification_status to customers viewing equipment details
