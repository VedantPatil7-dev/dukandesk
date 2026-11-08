import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding DukanDesk database...");

  // 1. Create or upsert Shop
  const shop = await prisma.shop.upsert({
    where: { code: "SAI-MUM-01" },
    update: {},
    create: {
      name: "Sai Mobiles & Service",
      code: "SAI-MUM-01",
      ownerName: "Sanjay Shinde",
      phone: "+91 9823144091",
      gstin: "27AABCS1429B1Z8",
      address: "Shop #4, Near Railway Station, Lamington Road, Mumbai - 400007",
      upiVpa: "saimobiles@okaxis",
      googleReviewUrl: "https://maps.google.com/?q=Sai+Mobiles+Lamington+Road",
    },
  });

  console.log("Created shop:", shop.name);

  // 2. Create Staff Users (Owner & Karigars)
  await prisma.user.deleteMany({ where: { shopId: shop.id } });

  const owner = await prisma.user.create({
    data: {
      shopId: shop.id,
      name: "Sanjay Shinde",
      role: "OWNER",
      pin: "9999",
      phone: "+91 9823144091",
    },
  });

  const karigar1 = await prisma.user.create({
    data: {
      shopId: shop.id,
      name: "Rahul Verma (Karigar)",
      role: "TECHNICIAN",
      pin: "1111",
      phone: "+91 9811223344",
    },
  });

  const karigar2 = await prisma.user.create({
    data: {
      shopId: shop.id,
      name: "Amit Panchal (Micro-Soldering)",
      role: "TECHNICIAN",
      pin: "2222",
      phone: "+91 9855667788",
    },
  });

  console.log("Created staff:", owner.name, karigar1.name, karigar2.name);

  // 3. Create Suppliers (Wholesale Market Runners)
  await prisma.supplier.deleteMany({ where: { shopId: shop.id } });

  const supplier1 = await prisma.supplier.create({
    data: {
      shopId: shop.id,
      name: "Raju Bhai Screen Wholesale",
      phone: "+91 9876543210",
      marketLocation: "Gala #14, 2nd Floor, Wholesale Hub",
      pendingBalance: 5600.0,
    },
  });

  const supplier2 = await prisma.supplier.create({
    data: {
      shopId: shop.id,
      name: "Omkar Spare Parts & Flex",
      phone: "+91 9765432109",
      marketLocation: "Shop #2, Station Road",
      pendingBalance: 1450.0,
    },
  });

  console.log("Created suppliers:", supplier1.name, supplier2.name);

  // 4. Create Standard Inventory
  await prisma.inventoryItem.deleteMany({ where: { shopId: shop.id } });

  const oemDisplay = await prisma.inventoryItem.create({
    data: {
      shopId: shop.id,
      name: "iPhone 13 OLED Display Unit (OEM Grade)",
      category: "DISPLAY",
      grade: "OEM_ORIGINAL",
      compatibleModels: "Apple iPhone 13 (128GB, 256GB)",
      costPrice: 2200.0,
      sellingPrice: 3400.0,
      stockQuantity: 4,
      defaultWarrantyDays: 180,
    },
  });

  const firstCopyDisplay = await prisma.inventoryItem.create({
    data: {
      shopId: shop.id,
      name: "iPhone 13 First Copy / Grade A Screen",
      category: "DISPLAY",
      grade: "FIRST_COPY",
      compatibleModels: "Apple iPhone 13",
      costPrice: 950.0,
      sellingPrice: 1750.0,
      stockQuantity: 8,
      defaultWarrantyDays: 30,
    },
  });

  const samsungDisplay = await prisma.inventoryItem.create({
    data: {
      shopId: shop.id,
      name: "Samsung Galaxy M31 AMOLED Panel",
      category: "DISPLAY",
      grade: "OEM_ORIGINAL",
      compatibleModels: "Samsung M31, M31s",
      costPrice: 1800.0,
      sellingPrice: 2800.0,
      stockQuantity: 3,
      defaultWarrantyDays: 90,
    },
  });

  const battery = await prisma.inventoryItem.create({
    data: {
      shopId: shop.id,
      name: "High-Capacity 5000mAh Battery",
      category: "BATTERY",
      grade: "OEM_ORIGINAL",
      compatibleModels: "Redmi Note 10 / 11, Poco M3",
      costPrice: 500.0,
      sellingPrice: 1100.0,
      stockQuantity: 12,
      defaultWarrantyDays: 180,
    },
  });

  console.log("Created inventory items");

  // 5. Create Sample Customers
  await prisma.customer.deleteMany({ where: { shopId: shop.id } });

  const cust1 = await prisma.customer.create({
    data: {
      shopId: shop.id,
      name: "Vedant Shinde",
      phone: "+91 9823144091",
    },
  });

  const cust2 = await prisma.customer.create({
    data: {
      shopId: shop.id,
      name: "Priya Sharma",
      phone: "+91 9819001122",
    },
  });

  const cust3 = await prisma.customer.create({
    data: {
      shopId: shop.id,
      name: "Rajesh Patil",
      phone: "+91 9765112233",
    },
  });

  console.log("Created customers");

  // 6. Create Seed Job Sheets (matching our deck presentation)
  await prisma.jobSheet.deleteMany({ where: { shopId: shop.id } });

  // Job 1: #DD-26-8902 (Ready for Delivery with OEM Display)
  const job1 = await prisma.jobSheet.create({
    data: {
      shopId: shop.id,
      customerId: cust1.id,
      jobNumber: "#DD-26-8902",
      deviceType: "MOBILE",
      brand: "Apple",
      model: "iPhone 13 (128 GB)",
      color: "Midnight Blue",
      imeiSerial: "354928114092182",
      patternCode: "0-1-2-5-8",
      pinCode: "1409",
      isDeadOnArrival: false,
      simTrayReturned: true,
      accessoriesReturned: "SIM card handed back at counter",
      intakeChecklist: JSON.stringify({
        frontGlass: "BROKEN",
        touch: "DEAD_BOTTOM_HALF",
        chargingPort: "OK",
        bodyDent: "CORNER_SCUFF",
        waterContact: "NONE",
      }),
      intakePhotos: JSON.stringify([
        "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&auto=format&fit=crop",
      ]),
      reportedIssue: "Dropped on road; front glass shattered, touch not responding at bottom",
      diagnosticNote: "Inner AMOLED pixel bleeding from bottom impact. Touch grid line broken. Frame straightened.",
      status: "READY",
      secureToken: "dd-8902-token",
      selectedOptionName: "OEM Original Grade (₹3,400)",
      customerSelectionAlert: true,
      estimateApprovedAt: new Date(Date.now() - 3600000 * 4),
      estimateOptions: JSON.stringify([
        {
          id: "opt_oem_13",
          name: "OEM Original Grade",
          grade: "OEM_ORIGINAL",
          price: 3400,
          warrantyDays: 180,
          accuracy: "100% Color & Touch Accuracy",
          description: "Full AMOLED unit. 180-day direct replacement warranty. Best for long-term durability.",
          isRecommended: true,
        },
        {
          id: "opt_copy_13",
          name: "First Copy / Grade A",
          grade: "FIRST_COPY",
          price: 1750,
          warrantyDays: 30,
          accuracy: "80% Brightness & Refresh",
          description: "Affordable temporary fix. Good day-to-day display with 30-day testing window.",
          isRecommended: false,
        },
        {
          id: "opt_chip_13",
          name: "Chipset / IC Repair",
          grade: "IC_CHIP_LEVEL",
          price: 1200,
          warrantyDays: 15,
          accuracy: "Micro-soldering fix",
          description: "Micro-soldering repair for backlight coil. Saves motherboard from swap.",
          isRecommended: false,
        },
      ]),
      items: {
        create: [
          {
            inventoryItemId: oemDisplay.id,
            description: "OLED Display Unit (OEM Original)",
            grade: "OEM_ORIGINAL",
            whyReplaced: "Inner AMOLED pixel bleeding from bottom impact. Touch grid failed.",
            costPrice: 2200.0,
            sellingPrice: 3400.0,
            warrantyDays: 180,
          },
        ],
      },
    },
  });

  // Job 2: #DD-26-8903 (Estimate Sent to Priya for Samsung S21)
  const job2 = await prisma.jobSheet.create({
    data: {
      shopId: shop.id,
      customerId: cust2.id,
      jobNumber: "#DD-26-8903",
      deviceType: "MOBILE",
      brand: "Samsung",
      model: "Galaxy S21 (Phantom Gray)",
      imeiSerial: "359901029384756",
      pinCode: "2580",
      isDeadOnArrival: false,
      simTrayReturned: true,
      intakeChecklist: JSON.stringify({
        frontGlass: "OK",
        batteryDrain: "DRAINING_IN_2_HOURS",
        backCover: "SLIGHT_SWOLLEN",
      }),
      intakePhotos: JSON.stringify([]),
      reportedIssue: "Battery swelling up, back cover lifting",
      diagnosticNote: "Battery cell degradation (health 68%). Charging cycle 1240. Risk of puffing.",
      status: "ESTIMATE_SENT",
      secureToken: "dd-8903-token",
      estimateOptions: JSON.stringify([
        {
          id: "opt_s21_oem",
          name: "OEM Original Battery (4000mAh)",
          grade: "OEM_ORIGINAL",
          price: 1850,
          warrantyDays: 180,
          accuracy: "100% Backup Life (Same as New)",
          description: "Original Samsung certified cell with thermal protection sensor.",
          isRecommended: true,
        },
        {
          id: "opt_s21_copy",
          name: "Compatible Grade-A Battery",
          grade: "FIRST_COPY",
          price: 1100,
          warrantyDays: 60,
          accuracy: "85% Backup Capacity",
          description: "Budget-friendly reliable replacement battery with 60 days warranty.",
          isRecommended: false,
        },
      ]),
      items: {
        create: [
          {
            description: "High-Capacity Replacement Battery",
            grade: "OEM_ORIGINAL",
            whyReplaced: "Puffed cell pushing against back glass. Needs immediate replacement.",
            costPrice: 550.0,
            sellingPrice: 1250.0,
            warrantyDays: 180,
          },
        ],
      },
    },
  });

  // Job 3: #DD-26-8904 (Rush Intake - Rajesh Patil)
  const job3 = await prisma.jobSheet.create({
    data: {
      shopId: shop.id,
      customerId: cust3.id,
      jobNumber: "#DD-26-8904",
      deviceType: "MOBILE",
      brand: "Redmi",
      model: "Note 11",
      isDeadOnArrival: true,
      simTrayReturned: false,
      intakeChecklist: JSON.stringify({
        power: "DEAD_NO_BOOT",
        waterContact: "SUSPECTED",
      }),
      intakePhotos: JSON.stringify([]),
      reportedIssue: "Fell in sink yesterday. Not powering on, red indicator blinking.",
      status: "INTAKE",
      secureToken: "dd-8904-token",
    },
  });

  console.log("Created seed jobs:", job1.jobNumber, job2.jobNumber, job3.jobNumber);
  console.log("Database successfully seeded!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
