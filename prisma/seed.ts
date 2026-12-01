/**
 * Demo catalog & ops seed — idempotent: safe to run repeatedly.
 *
 *   bunx prisma db seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_USERS = {
  testAdmin: {
    email: "admin@vendary.test",
    name: "Vendary Demo Admin",
    firstName: "Vendary",
    lastName: "Admin",
    password: "Admin@1234",
    role: "ADMIN" as const,
  },
  admin: {
    email: "admin@vendary.in",
    name: "Aarav Mehta",
    firstName: "Aarav",
    lastName: "Mehta",
    password: "Admin@1234",
    role: "ADMIN" as const,
  },
  buyer: {
    email: "buyer@vendary.in",
    name: "Priya Sharma",
    firstName: "Priya",
    lastName: "Sharma",
    password: "Buyer@1234",
    role: "USER" as const,
  },
};

type SeedProduct = {
  name: string;
  price: number;
  stockQty: number;
  tag: string;
  isFeatured?: boolean;
  thumbnail: string;
  images: string[];
  shortDescription: string;
  description: string;
};

const categories: { name: string; products: SeedProduct[] }[] = [
  {
    name: "Art",
    products: [
      {
        name: "Madhubani Fish Motif Painting",
        price: 2499,
        stockQty: 12,
        tag: "Madhubani",
        isFeatured: true,
        thumbnail: "/assets/products/art-madhubani.jpg",
        images: ["/assets/products/art-madhubani.jpg", "/assets/products/art-pattachitra.jpg"],
        shortDescription:
          "Hand-painted Madhubani folk art on handmade paper, fish motif symbolising prosperity.",
        description:
          "An authentic Madhubani painting from the Mithila region of Bihar, hand-painted with natural dyes and bamboo-twig brushes. The fish motif is a traditional symbol of prosperity and good fortune. Each piece is signed by the artist and ships unframed in a protective tube.",
      },
      {
        name: "Warli Village Wall Art",
        price: 1899,
        stockQty: 18,
        tag: "Warli",
        thumbnail: "/assets/products/art-warli.jpg",
        images: ["/assets/products/art-warli.jpg", "/assets/products/art-madhubani.jpg"],
        shortDescription: "Tribal Warli art in white rice-paste pigment on earth-toned canvas.",
        description:
          "Warli is the tribal art of the Sahyadri foothills in Maharashtra, painted by women in white rice-paste pigment. This canvas shows a village harvest celebration — tarpa dancers, huts and farm scenes in the iconic geometric style.",
      },
      {
        name: "Pattachitra Peacock Artwork",
        price: 4999,
        stockQty: 6,
        tag: "Pattachitra",
        thumbnail: "/assets/products/art-pattachitra.jpg",
        images: ["/assets/products/art-pattachitra.jpg", "/assets/products/art-tanjore.jpg"],
        shortDescription: "Intricate Odisha Pattachitra with natural pigments on treated cloth.",
        description:
          "Pattachitra is one of India's oldest living painting traditions. This peacock composition is painted on cloth treated with tamarind gum and chalk, using mineral and vegetable pigments, then finished with a lacquer sheen by master painters in Raghurajpur.",
      },
      {
        name: "Thanjavur Gold-Leaf Panel",
        price: 6499,
        stockQty: 5,
        tag: "Tanjore",
        thumbnail: "/assets/products/art-tanjore.jpg",
        images: ["/assets/products/art-tanjore.jpg", "/assets/products/art-pattachitra.jpg"],
        shortDescription: "Classic Thanjavur gesso-relief painting embellished with 22k gold foil.",
        description:
          "Handcrafted in Thanjavur, Tamil Nadu, featuring raised limestone gesso relief work, rich mineral pigments, and genuine gold-leaf accents mounted on seasoned jackwood.",
      },
    ],
  },
  {
    name: "Toys",
    products: [
      {
        name: "Channapatna Wooden Spinning Tops",
        price: 349,
        stockQty: 40,
        tag: "Channapatna",
        thumbnail: "/assets/products/toys-channapatna.jpg",
        images: [
          "/assets/products/toys-channapatna.jpg",
          "/assets/products/toys-wooden-elephant.jpg",
        ],
        shortDescription: "Set of four lacquered spinning tops, food-safe colours, non-toxic.",
        description:
          "From Karnataka's toy town: hand-turned hale wood spinning tops finished with natural lac and vegetable dyes. Food-safe, splinter-free and durable enough to be handed down. Set of four in assorted colours.",
      },
      {
        name: "Kondapalli Carved Bull Set",
        price: 1299,
        stockQty: 15,
        tag: "Kondapalli",
        thumbnail: "/assets/products/toys-kondapalli.jpg",
        images: ["/assets/products/toys-kondapalli.jpg", "/assets/products/toys-channapatna.jpg"],
        shortDescription:
          "Hand-carved Kondapalli bulls in soft treewood, natural tamarind-seed finish.",
        description:
          "The toy-makers of Kondapalli, Andhra Pradesh, have carved this style for four centuries. Each bull is shaped from soft poniki wood, painted with natural colours, and finished with tamarind-seed paste.",
      },
      {
        name: "Rajasthani Kathputli Puppet Pair",
        price: 899,
        stockQty: 22,
        tag: "Kathputli",
        thumbnail: "/assets/products/toys-kathputli.jpg",
        images: ["/assets/products/toys-kathputli.jpg", "/assets/products/toys-kondapalli.jpg"],
        shortDescription: "Traditional Rajasthani string puppets dressed in hand-stitched brocade.",
        description:
          "Hand-carved mango-wood heads painted with expressive Rajasthani folk features and dressed in vibrant gota-patti brocade robes. Great for storytelling and cultural decor.",
      },
      {
        name: "Carved Rosewood Toy Elephant",
        price: 1499,
        stockQty: 14,
        tag: "Rosewood",
        thumbnail: "/assets/products/toys-wooden-elephant.jpg",
        images: [
          "/assets/products/toys-wooden-elephant.jpg",
          "/assets/products/toys-channapatna.jpg",
        ],
        shortDescription: "Hand-carved Mysore rosewood elephant with smooth beeswax finish.",
        description:
          "Carved from sustainably sourced Indian rosewood by Mysore artisans, sanded to a satin sheen and conditioned with natural beeswax.",
      },
    ],
  },
  {
    name: "Pottery",
    products: [
      {
        name: "Jaipur Blue Pottery Vase",
        price: 1199,
        stockQty: 20,
        tag: "Jaipur Blue",
        isFeatured: true,
        thumbnail: "/assets/products/pottery-jaipur-blue.jpg",
        images: ["/assets/products/pottery-jaipur-blue.jpg", "/assets/products/pottery-khurja.jpg"],
        shortDescription: "Iconic turquoise-cobalt glazed vase, quartz-based, hand-painted floral.",
        description:
          "Jaipur's signature blue pottery — a quartz-based, low-temperature glazed ware with Persian roots. Hand-painted floral vine in cobalt on the classic turquoise ground. Each piece varies slightly by hand.",
      },
      {
        name: "Terracotta Hand-Thrown Water Matka",
        price: 799,
        stockQty: 25,
        tag: "Terracotta",
        thumbnail: "/assets/products/pottery-khurja.jpg",
        images: [
          "/assets/products/pottery-khurja.jpg",
          "/assets/products/pottery-terracotta-diya.jpg",
        ],
        shortDescription: "Breathable unglazed riverbank clay pot for naturally cool water.",
        description:
          "Wheel-thrown by studio potters from fine alluvial clay and kiln-fired without chemical glazes. Naturally porous walls keep drinking water cool and earthy.",
      },
      {
        name: "Longpi Black Pottery Kettle",
        price: 2199,
        stockQty: 8,
        tag: "Longpi",
        thumbnail: "/assets/products/pottery-longpi.jpg",
        images: ["/assets/products/pottery-longpi.jpg", "/assets/products/pottery-jaipur-blue.jpg"],
        shortDescription: "Stone-pottery kettle from Manipur, fired without a wheel or glaze.",
        description:
          "Longpi ham is a serpentine-stone pottery made only in Longpi village, Manipur — shaped entirely by hand without a potter's wheel, polished with wild leaves, and fired with straw.",
      },
      {
        name: "Handcrafted Terracotta Diya Set (12 Pcs)",
        price: 449,
        stockQty: 45,
        tag: "Terracotta",
        thumbnail: "/assets/products/pottery-terracotta-diya.jpg",
        images: [
          "/assets/products/pottery-terracotta-diya.jpg",
          "/assets/products/pottery-khurja.jpg",
        ],
        shortDescription: "Set of 12 wheel-thrown terracotta oil lamps with scalloped rims.",
        description:
          "Sun-dried and wood-kiln fired by village potters for Diwali, pujas, and evening ambience. Reusable with cotton wicks and sesame or mustard oil.",
      },
    ],
  },
  {
    name: "Weaves",
    products: [
      {
        name: "Kashmiri Pashmina Shawl",
        price: 8999,
        stockQty: 6,
        tag: "Pashmina",
        isFeatured: true,
        thumbnail: "/assets/products/weaves-pashmina.jpg",
        images: ["/assets/products/weaves-pashmina.jpg", "/assets/products/weaves-banarasi.jpg"],
        shortDescription: "Featherweight hand-spun pashmina, Kani border, GI-certified wool.",
        description:
          "Woven on a pit loom in Srinagar from GI-certified Changthangi pashmina wool — featherweight, warm and impossibly soft. The Kani-style border is woven, not printed. 100 × 200 cm.",
      },
      {
        name: "Pochampally Ikat Cotton Saree",
        price: 3499,
        stockQty: 12,
        tag: "Ikat",
        thumbnail: "/assets/products/weaves-ikat.jpg",
        images: ["/assets/products/weaves-ikat.jpg", "/assets/products/weaves-kalamkari.jpg"],
        shortDescription: "Double-ikat telia rumal saree, yarn-dyed in natural indigo.",
        description:
          "Pochampally double-ikat is resist-dyed at the yarn stage so the pattern emerges blurred-edge perfect on the loom. 6.3 m with blouse piece, from weaver cooperatives in Telangana.",
      },
      {
        name: "Kalamkari Bed Runner",
        price: 2799,
        stockQty: 14,
        tag: "Kalamkari",
        thumbnail: "/assets/products/weaves-kalamkari.jpg",
        images: ["/assets/products/weaves-kalamkari.jpg", "/assets/products/weaves-ikat.jpg"],
        shortDescription: "Hand block-printed kalamkari cotton runner, myrobalan and madder dyes.",
        description:
          "Kalamkari literally means 'pen work'. Block-printed and hand-painted with myrobalan, madder root and iron-rust inks, then washed in river sand — the traditional Andhra process.",
      },
      {
        name: "Banarasi Katan Silk Saree",
        price: 11499,
        stockQty: 4,
        tag: "Banarasi",
        thumbnail: "/assets/products/weaves-banarasi.jpg",
        images: ["/assets/products/weaves-banarasi.jpg", "/assets/products/weaves-pashmina.jpg"],
        shortDescription: "Pure mulberry katan silk handwoven in Varanasi with zari motifs.",
        description:
          "Woven on traditional pit looms in Varanasi using pure mulberry silk and antique-finish zari kadhua motifs. Includes unstitched brocade blouse piece.",
      },
    ],
  },
  {
    name: "Jewelry",
    products: [
      {
        name: "Meenakari Enamel Earrings",
        price: 1599,
        stockQty: 16,
        tag: "Meenakari",
        thumbnail: "/assets/products/jewelry-meenakari.jpg",
        images: [
          "/assets/products/jewelry-meenakari.jpg",
          "/assets/products/jewelry-temple-necklace.jpg",
        ],
        shortDescription: "Jaipuri meenakari jhumkas in brass with hand-fired enamel.",
        description:
          "Meenakari is the art of firing coloured enamel onto metal. These jhumka earrings are brass-based, hand-enameled in Jaipur's Johari Bazaar tradition, with nickel-free posts.",
      },
      {
        name: "Temple Silver Necklace",
        price: 6499,
        stockQty: 5,
        tag: "Temple",
        isFeatured: true,
        thumbnail: "/assets/products/jewelry-temple-necklace.jpg",
        images: [
          "/assets/products/jewelry-temple-necklace.jpg",
          "/assets/products/jewelry-meenakari.jpg",
        ],
        shortDescription: "92.5 sterling silver temple-work necklace from Nagercoil artisans.",
        description:
          "South Indian temple jewellery repoussé work, cast and chased in 92.5 sterling silver by fifth-generation artisans. Hallmarked; arrives in a handloom cotton pouch.",
      },
      {
        name: "Bidriware Silver-Inlay Cufflinks",
        price: 1899,
        stockQty: 11,
        tag: "Bidriware",
        thumbnail: "/assets/products/jewelry-bidriware.jpg",
        images: ["/assets/products/jewelry-bidriware.jpg", "/assets/products/jewelry-bangles.jpg"],
        shortDescription:
          "Gunmetal Bidriware cufflinks with pure silver inlay, GI-crafted in Bidar.",
        description:
          "Bidriware from Bidar, Karnataka: a blackened zinc-copper alloy inlaid with pure silver wire, the matte black finish induced by soil unique to Bidar fort.",
      },
      {
        name: "Jaipuri Lac Bangles Set",
        price: 949,
        stockQty: 28,
        tag: "Lac Craft",
        thumbnail: "/assets/products/jewelry-bangles.jpg",
        images: ["/assets/products/jewelry-bangles.jpg", "/assets/products/jewelry-meenakari.jpg"],
        shortDescription: "Hand-rolled natural lac bangles studded with mirror and glass beads.",
        description:
          "Crafted over charcoal braziers by Jaipur's Maniharan artisans using natural resinous lac and hand-set glass kundan accents. Set of 6 bangles.",
      },
    ],
  },
  {
    name: "Decor",
    products: [
      {
        name: "Kerala Brass Nilavilakku Lamp",
        price: 2999,
        stockQty: 14,
        tag: "Brass",
        thumbnail: "/assets/products/decor-brass-diya.jpg",
        images: ["/assets/products/decor-brass-diya.jpg", "/assets/products/decor-brass-urli.jpg"],
        shortDescription: "Solid sand-cast brass standing oil lamp with five-wick diya bowl.",
        description:
          "Hand-cast in Mannar, Kerala using traditional lost-sand moulds and finished to a warm antique lustre. Ideal for foyers, meditation corners, and festive lighting.",
      },
      {
        name: "Bastar Dhokra Brass Figurine",
        price: 2499,
        stockQty: 9,
        tag: "Dhokra",
        thumbnail: "/assets/products/decor-dhokra.jpg",
        images: ["/assets/products/decor-dhokra.jpg", "/assets/products/decor-brass-diya.jpg"],
        shortDescription: "4,000-year-old lost-wax brass sculpture crafted by Bastar artisans.",
        description:
          "Created using the ancient cire-perdue (lost-wax) casting method in Chhattisgarh. Each mould is broken to reveal the piece, making every sculpture one of a kind.",
      },
      {
        name: "Rajasthani Carved Teak Jharokha Frame",
        price: 4299,
        stockQty: 7,
        tag: "Jharokha",
        thumbnail: "/assets/products/decor-jharokha.jpg",
        images: ["/assets/products/decor-jharokha.jpg", "/assets/products/decor-dhokra.jpg"],
        shortDescription: "Hand-carved reclaimed teak arched window mirror frame from Jodhpur.",
        description:
          "Inspired by Haveli palace architecture, this wall-mountable jharokha frame is hand-chiselled from seasoned reclaimed teakwood with distressed mineral paint accents.",
      },
      {
        name: "Hand-Hammered Brass Urli Bowl",
        price: 3299,
        stockQty: 11,
        tag: "Urli",
        thumbnail: "/assets/products/decor-brass-urli.jpg",
        images: ["/assets/products/decor-brass-urli.jpg", "/assets/products/decor-brass-diya.jpg"],
        shortDescription: "Heavy-gauge hammered brass urli for floating flowers and tealights.",
        description:
          "Hand-beaten by Moradabad metalsmiths into a wide shallow vessel with flared handles. Fill with water, rose petals, and floating diyas for welcoming entryways.",
      },
    ],
  },
];

async function upsertDemoUser(u: (typeof DEMO_USERS)[keyof typeof DEMO_USERS]) {
  const passwordHash = await bcrypt.hash(u.password, 10);
  return prisma.user.upsert({
    where: { email: u.email },
    update: {
      role: u.role,
      name: u.name,
      firstName: u.firstName,
      lastName: u.lastName,
      emailVerified: new Date(),
      password: passwordHash,
    },
    create: {
      email: u.email,
      name: u.name,
      firstName: u.firstName,
      lastName: u.lastName,
      role: u.role,
      emailVerified: new Date(),
      password: passwordHash,
    },
  });
}

async function main() {
  const [, admin, buyer] = await Promise.all([
    upsertDemoUser(DEMO_USERS.testAdmin),
    upsertDemoUser(DEMO_USERS.admin),
    upsertDemoUser(DEMO_USERS.buyer),
  ]);

  const seededProducts: { id: string; name: string; price: number; thumbnail: string }[] = [];

  for (const { name: categoryName, products } of categories) {
    const category = await prisma.category.upsert({
      where: { name: categoryName },
      update: {},
      create: { name: categoryName },
    });

    for (const product of products) {
      const existing = await prisma.product.findFirst({
        where: { name: product.name },
        select: { id: true },
      });

      const data = {
        name: product.name,
        price: product.price,
        stockQty: product.stockQty,
        tag: product.tag,
        isFeatured: Boolean(product.isFeatured),
        shortDescription: product.shortDescription,
        description: product.description,
        availability: "IN_STOCK" as const,
        shippingTime: "5-10 business days",
        category: { connect: { id: category.id } },
        user: { connect: { id: admin.id } },
        thumbnail: product.thumbnail,
      };

      let savedId: string;
      if (existing) {
        await prisma.product.update({
          where: { id: existing.id },
          data: {
            ...data,
            images: {
              deleteMany: {},
              create: product.images.map((url, index) => ({
                url,
                isMain: index === 0,
              })),
            },
          },
        });
        savedId = existing.id;
      } else {
        const created = await prisma.product.create({
          data: {
            ...data,
            images: {
              create: product.images.map((url, index) => ({
                url,
                isMain: index === 0,
              })),
            },
          },
          select: { id: true },
        });
        savedId = created.id;
      }

      seededProducts.push({
        id: savedId,
        name: product.name,
        price: product.price,
        thumbnail: product.thumbnail,
      });
    }
  }

  // Saved addresses for demo buyer
  const existingAddr = await prisma.savedAddress.findFirst({
    where: { userId: buyer.id, label: "Home" },
    select: { id: true },
  });
  if (!existingAddr) {
    await prisma.savedAddress.create({
      data: {
        userId: buyer.id,
        label: "Home",
        firstName: "Priya",
        lastName: "Sharma",
        phone: "+919876543210",
        line1: "42, 12th Main Road, Indiranagar",
        line2: "Near Metro Station",
        area: "Indiranagar",
        landmark: "Opposite Park",
        state: "Karnataka",
        postalCode: "560038",
        country: "India",
        isDefault: true,
      },
    });
  }

  // Coupons for storefront + admin /admin/coupons
  const couponDefs = [
    {
      code: "CRAFT10",
      type: "PERCENT" as const,
      value: 10,
      minSubtotal: 1000,
      usageLimit: 200,
      isActive: true,
      endsAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
    {
      code: "FESTIVE250",
      type: "FIXED" as const,
      value: 250,
      minSubtotal: 1500,
      usageLimit: 100,
      isActive: true,
      endsAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    },
    {
      code: "ARTISAN15",
      type: "PERCENT" as const,
      value: 15,
      minSubtotal: 3500,
      usageLimit: 50,
      isActive: true,
      endsAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    },
    {
      code: "DIWALI20",
      type: "PERCENT" as const,
      value: 20,
      minSubtotal: 2000,
      usageLimit: 100,
      isActive: false,
      endsAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
  ];

  const craft10 = await prisma.coupon.upsert({
    where: { code: couponDefs[0].code },
    update: {},
    create: couponDefs[0],
  });
  for (const c of couponDefs.slice(1)) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  // Wishlist items for demo buyer
  for (const p of seededProducts.slice(0, 4)) {
    await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId: buyer.id, productId: p.id } },
      update: {},
      create: { userId: buyer.id, productId: p.id },
    });
  }

  // Verified reviews on featured products
  const reviewSpecs = [
    {
      idx: 0,
      rating: 5,
      review:
        "The brushwork and natural pigments on this Madhubani piece are extraordinary. Arrived safely in a sturdy tube.",
    },
    {
      idx: 8,
      rating: 5,
      review:
        "Vibrant Jaipur blue glaze and delicate floral detailing — looks stunning on our living room console.",
    },
    {
      idx: 12,
      rating: 5,
      review:
        "Featherlight yet remarkably warm. You can immediately feel the hand-spun pashmina weave.",
    },
    {
      idx: 17,
      rating: 4,
      review:
        "Intricate temple repoussé detailing on sterling silver. Packaging felt thoughtful and authentic.",
    },
  ];
  for (const r of reviewSpecs) {
    const product = seededProducts[r.idx];
    if (!product) continue;
    await prisma.review.upsert({
      where: { userId_productId: { userId: buyer.id, productId: product.id } },
      update: {},
      create: {
        userId: buyer.id,
        productId: product.id,
        rating: r.rating,
        review: r.review,
        verifiedPurchase: true,
      },
    });
  }

  // Rich orders across the last 20 days for /admin, /admin/analytics, and /my-orders
  const existingDemoOrders = await prisma.order.count({
    where: { userId: buyer.id },
  });

  if (existingDemoOrders === 0 && seededProducts.length >= 20) {
    const dayMs = 24 * 60 * 60 * 1000;
    const orderTemplates = [
      { daysAgo: 18, status: "delivered" as const, indices: [0, 8], couponId: craft10.id },
      { daysAgo: 15, status: "delivered" as const, indices: [12], couponId: null },
      { daysAgo: 12, status: "delivered" as const, indices: [17, 4], couponId: null },
      { daysAgo: 9, status: "shipped" as const, indices: [20, 21], couponId: null },
      { daysAgo: 6, status: "confirmed" as const, indices: [2, 13], couponId: null },
      { daysAgo: 3, status: "confirmed" as const, indices: [15], couponId: null },
      { daysAgo: 1, status: "pending" as const, indices: [23], couponId: null },
      { daysAgo: 11, status: "cancelled" as const, indices: [5], couponId: null },
    ];

    for (let i = 0; i < orderTemplates.length; i++) {
      const tpl = orderTemplates[i];
      const createdAt = new Date(Date.now() - tpl.daysAgo * dayMs);
      const lineProducts = tpl.indices.map((idx) => seededProducts[idx]);
      const subtotal = lineProducts.reduce((sum, p) => sum + p.price, 0);
      const discountAmount = tpl.couponId ? Math.round(subtotal * 0.1) : 0;
      const taxable = subtotal - discountAmount;
      const taxAmount = Math.round(taxable * 0.08 * 100) / 100;
      const total = taxable + taxAmount;

      const order = await prisma.order.create({
        data: {
          user: { connect: { id: buyer.id } },
          status: tpl.status,
          paymentMethod: "razorpay",
          paymentId: tpl.status !== "pending" ? `pay_demo_${String(i + 1).padStart(4, "0")}` : "",
          transactionId: `order_demo_${String(i + 1).padStart(4, "0")}`,
          taxAmount,
          discountAmount,
          total,
          couponCode: tpl.couponId ? "CRAFT10" : null,
          createdAt,
          updatedAt: createdAt,
          address: {
            create: {
              firstName: "Priya",
              lastName: "Sharma",
              phone: "+919876543210",
              address: "42, 12th Main Road, Indiranagar",
              area: "Indiranagar",
              landmark: "Opposite Park",
              state: "Karnataka",
              postalCode: "560038",
              country: "India",
            },
          },
          items: {
            create: lineProducts.map((p) => ({
              productId: p.id,
              productName: p.name,
              price: p.price,
              productImage: p.thumbnail,
              quantity: 1,
            })),
          },
          events: {
            create: [
              {
                type: "order_created",
                toStatus: "pending",
                actorId: buyer.id,
                createdAt,
              },
              ...(tpl.status !== "pending"
                ? [
                    {
                      type: "status_changed",
                      fromStatus: "pending" as const,
                      toStatus: tpl.status,
                      actorId: admin.id,
                      createdAt: new Date(createdAt.getTime() + 3600 * 1000),
                    },
                  ]
                : []),
            ],
          },
        },
      });

      if (tpl.couponId) {
        await prisma.couponRedemption.create({
          data: {
            couponId: tpl.couponId,
            userId: buyer.id,
            orderId: order.id,
            amount: discountAmount,
          },
        });
        await prisma.coupon.update({
          where: { id: tpl.couponId },
          data: { usedCount: { increment: 1 } },
        });
      }
    }
  }

  console.log(
    `Seeded ${categories.length} categories, ${seededProducts.length} products, coupons, reviews, wishlist & demo orders.\n` +
      `Demo Customer: ${DEMO_USERS.buyer.email} / ${DEMO_USERS.buyer.password}\n` +
      `Demo Admin:    ${DEMO_USERS.admin.email} / ${DEMO_USERS.admin.password}`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
