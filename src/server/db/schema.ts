import { relations } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
} from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────
export const userRoleEnum = pgEnum("user_role", ["customer", "owner"]);

export const slotTypeEnum = pgEnum("slot_type", [
	"covered",
	"uncovered",
	"reserved",
]);

export const slotStatusEnum = pgEnum("slot_status", [
	"available",
	"booked",
	"maintenance",
	"occupied",
]);

export const bookingStatusEnum = pgEnum("booking_status", [
	"pending",
	"confirmed",
	"cancelled",
	"completed",
	"overstay",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
	"pending",
	"confirmed",
	"failed",
	"refunded",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
	"upi",
	"credit_card",
	"debit_card",
	"wallet",
	"other",
]);

export const notificationTypeEnum = pgEnum("notification_type", [
	"booking",
	"payment",
	"reminder",
	"maintenance",
	"system",
]);

export const feedbackTypeEnum = pgEnum("feedback_type", [
	"rating",
	"complaint",
	"issue",
	"suggestion",
]);

export const vehicleTypeEnum = pgEnum("vehicle_type", [
	"two_wheeler",
	"four_wheeler",
	"heavy_vehicle",
]);

// ─────────────────────────────────────────────
// BETTER AUTH TABLES (DO NOT RENAME COLUMNS)
// ─────────────────────────────────────────────
export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified")
		.$defaultFn(() => false)
		.notNull(),
	image: text("image"),
	createdAt: timestamp("created_at")
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp("updated_at")
		.$defaultFn(() => new Date())
		.notNull(),
	// Additional fields
	role: userRoleEnum("role").default("customer").notNull(),
	phone: text("phone"),
	vehicleType: vehicleTypeEnum("vehicle_type"),
	registrationNumber: text("registration_number"),
	parkingPropertyName: text("parking_property_name"),
	deletedAt: timestamp("deleted_at"),
});

export const session = pgTable("session", {
	id: text("id").primaryKey(),
	expiresAt: timestamp("expires_at").notNull(),
	token: text("token").notNull().unique(),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
	id: text("id").primaryKey(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at"),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	createdAt: timestamp("created_at").$defaultFn(() => new Date()),
	updatedAt: timestamp("updated_at").$defaultFn(() => new Date()),
});

// ─────────────────────────────────────────────
// VEHICLES (customer can have multiple)
// ─────────────────────────────────────────────
export const vehicle = pgTable(
	"vehicle",
	{
		id: text("id").primaryKey(),
		customerId: text("customer_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
		registrationNumber: text("registration_number").notNull(),
		label: text("label"),
		isPrimary: boolean("is_primary")
			.$defaultFn(() => false)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [index("vehicle_customer_idx").on(t.customerId)],
);

// ─────────────────────────────────────────────
// PARKING PROPERTY
// ─────────────────────────────────────────────
export const parkingProperty = pgTable(
	"parking_property",
	{
		id: text("id").primaryKey(),
		ownerId: text("owner_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		address: text("address").notNull(),
		city: text("city").notNull(),
		area: text("area"),
		landmark: text("landmark"),
		totalSlots: integer("total_slots").notNull(),
		facilities: text("facilities"),
		imageUrl: text("image_url"),
		isActive: boolean("is_active")
			.$defaultFn(() => true)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
		deletedAt: timestamp("deleted_at"),
	},
	(t) => [
		index("property_owner_idx").on(t.ownerId),
		index("property_city_idx").on(t.city),
	],
);

// ─────────────────────────────────────────────
// PARKING SLOT
// ─────────────────────────────────────────────
export const parkingSlot = pgTable(
	"parking_slot",
	{
		id: text("id").primaryKey(),
		propertyId: text("property_id")
			.notNull()
			.references(() => parkingProperty.id, { onDelete: "cascade" }),
		ownerId: text("owner_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		slotNumber: text("slot_number").notNull(),
		slotType: slotTypeEnum("slot_type").notNull().default("uncovered"),
		status: slotStatusEnum("status").notNull().default("available"),
		pricePerHour: numeric("price_per_hour", {
			precision: 10,
			scale: 2,
		}).notNull(),
		pricePerDay: numeric("price_per_day", { precision: 10, scale: 2 }),
		isPremium: boolean("is_premium")
			.$defaultFn(() => false)
			.notNull(),
		isHandicapAccessible: boolean("is_handicap_accessible")
			.$defaultFn(() => false)
			.notNull(),
		vehicleType: vehicleTypeEnum("vehicle_type"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
		deletedAt: timestamp("deleted_at"),
	},
	(t) => [
		index("slot_property_idx").on(t.propertyId),
		index("slot_owner_idx").on(t.ownerId),
		index("slot_status_idx").on(t.status),
	],
);

// ─────────────────────────────────────────────
// PRICING RULES (dynamic / promotional)
// ─────────────────────────────────────────────
export const pricingRule = pgTable(
	"pricing_rule",
	{
		id: text("id").primaryKey(),
		propertyId: text("property_id")
			.notNull()
			.references(() => parkingProperty.id, { onDelete: "cascade" }),
		ownerId: text("owner_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		label: text("label").notNull(),
		discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }),
		discountFlat: numeric("discount_flat", { precision: 10, scale: 2 }),
		peakPriceMultiplier: numeric("peak_price_multiplier", {
			precision: 5,
			scale: 2,
		}),
		validFrom: timestamp("valid_from"),
		validTo: timestamp("valid_to"),
		isActive: boolean("is_active")
			.$defaultFn(() => true)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("pricing_property_idx").on(t.propertyId),
		index("pricing_owner_idx").on(t.ownerId),
	],
);

// ─────────────────────────────────────────────
// BOOKINGS
// ─────────────────────────────────────────────
export const booking = pgTable(
	"booking",
	{
		id: text("id").primaryKey(),
		bookingRef: text("booking_ref").notNull().unique(),
		customerId: text("customer_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		slotId: text("slot_id")
			.notNull()
			.references(() => parkingSlot.id, { onDelete: "restrict" }),
		propertyId: text("property_id")
			.notNull()
			.references(() => parkingProperty.id, { onDelete: "restrict" }),
		ownerId: text("owner_id")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		vehicleId: text("vehicle_id").references(() => vehicle.id, {
			onDelete: "set null",
		}),
		checkIn: timestamp("check_in").notNull(),
		checkOut: timestamp("check_out").notNull(),
		actualCheckOut: timestamp("actual_check_out"),
		totalHours: numeric("total_hours", { precision: 6, scale: 2 }),
		baseAmount: numeric("base_amount", { precision: 10, scale: 2 }).notNull(),
		discountAmount: numeric("discount_amount", {
			precision: 10,
			scale: 2,
		}).$defaultFn(() => "0"),
		penaltyAmount: numeric("penalty_amount", {
			precision: 10,
			scale: 2,
		}).$defaultFn(() => "0"),
		totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
		status: bookingStatusEnum("status").notNull().default("pending"),
		notes: text("notes"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("booking_customer_idx").on(t.customerId),
		index("booking_slot_idx").on(t.slotId),
		index("booking_owner_idx").on(t.ownerId),
		index("booking_status_idx").on(t.status),
		index("booking_ref_idx").on(t.bookingRef),
		index("booking_checkin_idx").on(t.checkIn),
	],
);

// ─────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────
export const payment = pgTable(
	"payment",
	{
		id: text("id").primaryKey(),
		bookingId: text("booking_id")
			.notNull()
			.references(() => booking.id, { onDelete: "restrict" }),
		customerId: text("customer_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		ownerId: text("owner_id")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		transactionRef: text("transaction_ref").unique(),
		amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
		method: paymentMethodEnum("method").notNull().default("upi"),
		status: paymentStatusEnum("status").notNull().default("pending"),
		paidAt: timestamp("paid_at"),
		refundedAt: timestamp("refunded_at"),
		remarks: text("remarks"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("payment_booking_idx").on(t.bookingId),
		index("payment_customer_idx").on(t.customerId),
		index("payment_owner_idx").on(t.ownerId),
		index("payment_status_idx").on(t.status),
		index("payment_date_idx").on(t.createdAt),
	],
);

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────
export const notification = pgTable(
	"notification",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		type: notificationTypeEnum("type").notNull().default("system"),
		title: text("title").notNull(),
		message: text("message").notNull(),
		entityId: text("entity_id"),
		isRead: boolean("is_read")
			.$defaultFn(() => false)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		readAt: timestamp("read_at"),
	},
	(t) => [
		index("notification_user_idx").on(t.userId),
		index("notification_read_idx").on(t.userId, t.isRead),
	],
);

// ─────────────────────────────────────────────
// FEEDBACK
// ─────────────────────────────────────────────
export const feedback = pgTable(
	"feedback",
	{
		id: text("id").primaryKey(),
		customerId: text("customer_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		bookingId: text("booking_id").references(() => booking.id, {
			onDelete: "set null",
		}),
		propertyId: text("property_id").references(() => parkingProperty.id, {
			onDelete: "set null",
		}),
		ownerId: text("owner_id").references(() => user.id, {
			onDelete: "set null",
		}),
		type: feedbackTypeEnum("type").notNull().default("rating"),
		rating: integer("rating"),
		message: text("message"),
		isResolved: boolean("is_resolved")
			.$defaultFn(() => false)
			.notNull(),
		resolvedAt: timestamp("resolved_at"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("feedback_customer_idx").on(t.customerId),
		index("feedback_property_idx").on(t.propertyId),
		index("feedback_booking_idx").on(t.bookingId),
	],
);

// ─────────────────────────────────────────────
// RELATIONS
// ─────────────────────────────────────────────
export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	vehicles: many(vehicle),
	properties: many(parkingProperty),
	bookingsAsCustomer: many(booking, { relationName: "customerBookings" }),
	bookingsAsOwner: many(booking, { relationName: "ownerBookings" }),
	paymentsAsCustomer: many(payment, { relationName: "customerPayments" }),
	paymentsAsOwner: many(payment, { relationName: "ownerPayments" }),
	notifications: many(notification),
	feedbacks: many(feedback, { relationName: "customerFeedbacks" }),
	receivedFeedbacks: many(feedback, { relationName: "ownerFeedbacks" }),
	slots: many(parkingSlot),
	pricingRules: many(pricingRule),
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const vehicleRelations = relations(vehicle, ({ one, many }) => ({
	customer: one(user, { fields: [vehicle.customerId], references: [user.id] }),
	bookings: many(booking),
}));

export const parkingPropertyRelations = relations(
	parkingProperty,
	({ one, many }) => ({
		owner: one(user, {
			fields: [parkingProperty.ownerId],
			references: [user.id],
		}),
		slots: many(parkingSlot),
		bookings: many(booking),
		pricingRules: many(pricingRule),
		feedbacks: many(feedback),
	}),
);

export const parkingSlotRelations = relations(parkingSlot, ({ one, many }) => ({
	property: one(parkingProperty, {
		fields: [parkingSlot.propertyId],
		references: [parkingProperty.id],
	}),
	owner: one(user, { fields: [parkingSlot.ownerId], references: [user.id] }),
	bookings: many(booking),
}));

export const pricingRuleRelations = relations(pricingRule, ({ one }) => ({
	property: one(parkingProperty, {
		fields: [pricingRule.propertyId],
		references: [parkingProperty.id],
	}),
	owner: one(user, { fields: [pricingRule.ownerId], references: [user.id] }),
}));

export const bookingRelations = relations(booking, ({ one }) => ({
	customer: one(user, {
		fields: [booking.customerId],
		references: [user.id],
		relationName: "customerBookings",
	}),
	owner: one(user, {
		fields: [booking.ownerId],
		references: [user.id],
		relationName: "ownerBookings",
	}),
	slot: one(parkingSlot, {
		fields: [booking.slotId],
		references: [parkingSlot.id],
	}),
	property: one(parkingProperty, {
		fields: [booking.propertyId],
		references: [parkingProperty.id],
	}),
	vehicle: one(vehicle, {
		fields: [booking.vehicleId],
		references: [vehicle.id],
	}),
	payment: one(payment, {
		fields: [booking.id],
		references: [payment.bookingId],
	}),
}));

export const paymentRelations = relations(payment, ({ one }) => ({
	booking: one(booking, {
		fields: [payment.bookingId],
		references: [booking.id],
	}),
	customer: one(user, {
		fields: [payment.customerId],
		references: [user.id],
		relationName: "customerPayments",
	}),
	owner: one(user, {
		fields: [payment.ownerId],
		references: [user.id],
		relationName: "ownerPayments",
	}),
}));

export const notificationRelations = relations(notification, ({ one }) => ({
	user: one(user, { fields: [notification.userId], references: [user.id] }),
}));

export const feedbackRelations = relations(feedback, ({ one }) => ({
	customer: one(user, {
		fields: [feedback.customerId],
		references: [user.id],
		relationName: "customerFeedbacks",
	}),
	owner: one(user, {
		fields: [feedback.ownerId],
		references: [user.id],
		relationName: "ownerFeedbacks",
	}),
	booking: one(booking, {
		fields: [feedback.bookingId],
		references: [booking.id],
	}),
	property: one(parkingProperty, {
		fields: [feedback.propertyId],
		references: [parkingProperty.id],
	}),
}));
