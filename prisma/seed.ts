import "dotenv/config";
import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
    { name: "Camisetas", slug: "camisetas" },
    { name: "Moletons", slug: "moletons" },
    { name: "Roupas", slug: "roupas" },
    { name: "Acessórios", slug: "acessorios" },
    { name: "Geral", slug: "geral" },
];

type SeedProduct = Omit<Prisma.ProductCreateManyInput, "categoryId"> & {
    categorySlug: string;
};

const products: SeedProduct[] = [
    {
        name: "Camiseta Syntax Essential",
        slug: "camiseta-syntax-essential",
        description: "Camiseta básica em algodão para o dia a dia.",
        price: new Prisma.Decimal("79.90"),
        colors: ["Preto", "Branco"],
        stock: 30,
        categorySlug: "camisetas",
    },
    {
        name: "Camiseta Oversized Dev",
        slug: "camiseta-oversized-dev",
        description: "Camiseta oversized com caimento amplo.",
        price: new Prisma.Decimal("99.90"),
        colors: ["Preto", "Areia"],
        stock: 24,
        categorySlug: "camisetas",
    },
    {
        name: "Moletom Syntax Code",
        slug: "moletom-syntax-code",
        description: "Moletom confortável para os dias mais frios.",
        price: new Prisma.Decimal("189.90"),
        colors: ["Preto", "Cinza"],
        stock: 18,
        categorySlug: "moletons",
    },
    {
        name: "Jaqueta Dev Windbreaker",
        slug: "jaqueta-dev-windbreaker",
        description: "Jaqueta leve com proteção contra vento.",
        price: new Prisma.Decimal("229.90"),
        colors: ["Preto", "Verde"],
        stock: 12,
        categorySlug: "roupas",
    },
    {
        name: "Calça Cargo Utility",
        slug: "calca-cargo-utility",
        description: "Calça cargo com bolsos funcionais e corte moderno.",
        price: new Prisma.Decimal("179.90"),
        colors: ["Preto", "Caqui"],
        stock: 16,
        categorySlug: "roupas",
    },
    {
        name: "Bermuda Tech Comfort",
        slug: "bermuda-tech-comfort",
        description: "Bermuda versátil em tecido leve e resistente.",
        price: new Prisma.Decimal("119.90"),
        colors: ["Preto", "Azul-marinho"],
        stock: 20,
        categorySlug: "roupas",
    },
    {
        name: "Boné Syntax Minimal",
        slug: "bone-syntax-minimal",
        description: "Boné de aba curva com design minimalista.",
        price: new Prisma.Decimal("69.90"),
        colors: ["Preto", "Branco"],
        stock: 22,
        categorySlug: "acessorios",
    },
    {
        name: "Camiseta Pixel Art",
        slug: "camiseta-pixel-art",
        description: "Camiseta estampada inspirada na cultura digital.",
        price: new Prisma.Decimal("89.90"),
        colors: ["Branco", "Azul"],
        stock: 15,
        categorySlug: "camisetas",
    },
    {
        name: "Moletom Zip Runtime",
        slug: "moletom-zip-runtime",
        description: "Moletom com zíper frontal e capuz ajustável.",
        price: new Prisma.Decimal("219.90"),
        colors: ["Cinza", "Preto"],
        stock: 10,
        categorySlug: "moletons",
    },
    {
        name: "Calça Jogger Everyday",
        slug: "calca-jogger-everyday",
        description: "Calça jogger confortável para uso diário.",
        price: new Prisma.Decimal("159.90"),
        colors: ["Preto", "Cinza"],
        stock: 14,
        categorySlug: "roupas",
    },
];

type SeedOrder = {
    status: "PENDING" | "PAID" | "SHIPPED";
    paymentMethod: string;
    shippingAddress: Prisma.InputJsonObject;
    items: {
        productSlug: string;
        quantity: number;
        size?: string;
    }[];
};

const orders: SeedOrder[] = [
    {
        status: "PENDING",
        paymentMethod: "PIX",
        shippingAddress: {
            recipientName: "Cliente de exemplo",
            street: "Rua das Flores",
            number: "100",
            neighborhood: "Centro",
            city: "Sao Paulo",
            state: "SP",
            zipCode: "01000-000",
        },
        items: [
            {
                productSlug: "camiseta-syntax-essential",
                quantity: 2,
                size: "M",
            },
            { productSlug: "bone-syntax-minimal", quantity: 1 },
        ],
    },
    {
        status: "PAID",
        paymentMethod: "CREDIT_CARD",
        shippingAddress: {
            recipientName: "Cliente de exemplo",
            street: "Avenida Central",
            number: "250",
            neighborhood: "Jardins",
            city: "Rio de Janeiro",
            state: "RJ",
            zipCode: "20000-000",
        },
        items: [
            { productSlug: "moletom-syntax-code", quantity: 1, size: "L" },
            { productSlug: "camiseta-pixel-art", quantity: 1, size: "S" },
        ],
    },
    {
        status: "SHIPPED",
        paymentMethod: "PIX",
        shippingAddress: {
            recipientName: "Cliente de exemplo",
            street: "Rua do Comercio",
            number: "45",
            neighborhood: "Vila Nova",
            city: "Curitiba",
            state: "PR",
            zipCode: "80000-000",
        },
        items: [
            { productSlug: "calca-cargo-utility", quantity: 1, size: "40" },
            { productSlug: "bermuda-tech-comfort", quantity: 1 },
        ],
    },
];

try {
    const categoryIds = new Map<string, number>();
    for (const category of categories) {
        const savedCategory = await prisma.category.upsert({
            where: { slug: category.slug },
            update: { name: category.name, active: true },
            create: category,
        });
        categoryIds.set(category.slug, savedCategory.id);
    }

    for (const product of products) {
        const { categorySlug, ...productData } = product;
        const categoryId = categoryIds.get(categorySlug);
        if (categoryId === undefined) {
            throw new Error(`Categoria não encontrada no seed: ${categorySlug}`);
        }

        const images = [
            `https://placehold.co/600x400?text=${product.slug}+1`,
            `https://placehold.co/600x400?text=${product.slug}+2`,
        ];
        const sizes = product.slug.startsWith("bone")
            ? []
            : product.slug.startsWith("calca")
              ? ["38", "40", "42", "44"]
              : ["S", "M", "L"];

        await prisma.product.upsert({
            where: { slug: product.slug },
            update: { ...productData, categoryId, images, sizes },
            create: { ...productData, categoryId, images, sizes },
        });
    }

    console.log(`${products.length} produtos criados ou atualizados.`);

    const existingOrders = await prisma.order.count();
    if (existingOrders === 0) {
        const productSlugs = [
            ...new Set(
                orders.flatMap((order) =>
                    order.items.map((item) => item.productSlug),
                ),
            ),
        ];
        const seededProducts = await prisma.product.findMany({
            where: { slug: { in: productSlugs } },
            select: { id: true, slug: true, price: true },
        });
        const productsBySlug = new Map(
            seededProducts.map((product) => [product.slug, product]),
        );

        await prisma.$transaction(async (transaction) => {
            for (const order of orders) {
                const items = order.items.map((item) => {
                    const product = productsBySlug.get(item.productSlug);
                    if (!product) {
                        throw new Error(
                            `Produto não encontrado no seed: ${item.productSlug}`,
                        );
                    }

                    return {
                        product: { connect: { id: product.id } },
                        price: product.price,
                        quantity: item.quantity,
                        ...(item.size ? { size: item.size } : {}),
                    };
                });
                const total = items.reduce(
                    (sum, item) => sum.plus(item.price.mul(item.quantity)),
                    new Prisma.Decimal(0),
                );

                await transaction.order.create({
                    data: {
                        status: order.status,
                        paymentMethod: order.paymentMethod,
                        shippingAddress: order.shippingAddress,
                        total,
                        items: { create: items },
                    },
                });
            }
        });

        console.log(`${orders.length} pedidos e seus itens foram criados.`);
    } else {
        console.log(
            "Pedidos existentes; seed de pedidos ignorado para evitar duplicidades.",
        );
    }
} finally {
    await prisma.$disconnect();
}
