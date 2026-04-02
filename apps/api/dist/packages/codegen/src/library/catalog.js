export const libraryTemplates = [
    {
        id: "github",
        name: "GitHub",
        description: "Issues, repositories, pull requests, and user profile actions.",
        category: "Developer Tools",
        sourceUrl: "https://api.github.com",
        rawSpec: JSON.stringify({
            openapi: "3.0.3",
            info: {
                title: "GitHub Core API",
                version: "1.0.0"
            },
            servers: [{ url: "https://api.github.com" }],
            components: {
                securitySchemes: {
                    bearerAuth: {
                        type: "http",
                        scheme: "bearer"
                    }
                }
            },
            security: [{ bearerAuth: [] }],
            paths: {
                "/user": {
                    get: {
                        operationId: "getAuthenticatedUser",
                        tags: ["users"],
                        summary: "Get the authenticated user",
                        responses: {
                            "200": {
                                description: "User",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object",
                                            properties: {
                                                login: { type: "string" },
                                                id: { type: "integer" }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                "/repos/{owner}/{repo}/issues": {
                    get: {
                        operationId: "listRepositoryIssues",
                        tags: ["issues"],
                        summary: "List issues for a repository",
                        parameters: [
                            { name: "owner", in: "path", required: true, schema: { type: "string" } },
                            { name: "repo", in: "path", required: true, schema: { type: "string" } },
                            { name: "state", in: "query", required: false, schema: { type: "string" } }
                        ],
                        responses: {
                            "200": {
                                description: "Issues",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "array",
                                            items: {
                                                type: "object",
                                                properties: {
                                                    id: { type: "integer" },
                                                    title: { type: "string" }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }, null, 2)
    },
    {
        id: "stripe",
        name: "Stripe",
        description: "Payments, customers, and balance inspection.",
        category: "Payments",
        sourceUrl: "https://api.stripe.com/v1",
        rawSpec: JSON.stringify({
            openapi: "3.0.3",
            info: { title: "Stripe Core API", version: "1.0.0" },
            servers: [{ url: "https://api.stripe.com/v1" }],
            components: {
                securitySchemes: {
                    stripeKey: {
                        type: "apiKey",
                        in: "header",
                        name: "Authorization"
                    }
                }
            },
            security: [{ stripeKey: [] }],
            paths: {
                "/customers": {
                    get: {
                        operationId: "listCustomers",
                        tags: ["customers"],
                        summary: "List customers",
                        responses: {
                            "200": {
                                description: "Customers",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object",
                                            properties: {
                                                data: {
                                                    type: "array",
                                                    items: { type: "object", properties: { id: { type: "string" } } }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                "/balance": {
                    get: {
                        operationId: "getBalance",
                        tags: ["balance"],
                        summary: "Retrieve balance",
                        responses: {
                            "200": {
                                description: "Balance",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object",
                                            properties: {
                                                object: { type: "string" }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }, null, 2)
    },
    {
        id: "notion",
        name: "Notion",
        description: "Pages, databases, and search.",
        category: "Productivity",
        sourceUrl: "https://api.notion.com/v1",
        rawSpec: JSON.stringify({
            openapi: "3.0.3",
            info: { title: "Notion API", version: "1.0.0" },
            servers: [{ url: "https://api.notion.com/v1" }],
            components: {
                securitySchemes: {
                    bearerAuth: { type: "http", scheme: "bearer" }
                }
            },
            security: [{ bearerAuth: [] }],
            paths: {
                "/search": {
                    post: {
                        operationId: "searchWorkspace",
                        tags: ["search"],
                        summary: "Search content",
                        requestBody: {
                            required: false,
                            content: {
                                "application/json": {
                                    schema: {
                                        type: "object",
                                        properties: {
                                            query: { type: "string" }
                                        }
                                    }
                                }
                            }
                        },
                        responses: {
                            "200": {
                                description: "Search results",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object",
                                            properties: {
                                                results: {
                                                    type: "array",
                                                    items: { type: "object", properties: { id: { type: "string" } } }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }, null, 2)
    },
    {
        id: "slack",
        name: "Slack",
        description: "Channels, conversations, and messaging.",
        category: "Communication",
        sourceUrl: "https://slack.com/api",
        rawSpec: JSON.stringify({
            openapi: "3.0.3",
            info: { title: "Slack API", version: "1.0.0" },
            servers: [{ url: "https://slack.com/api" }],
            components: {
                securitySchemes: {
                    bearerAuth: { type: "http", scheme: "bearer" }
                }
            },
            security: [{ bearerAuth: [] }],
            paths: {
                "/conversations.list": {
                    get: {
                        operationId: "listConversations",
                        tags: ["conversations"],
                        summary: "List conversations",
                        responses: {
                            "200": {
                                description: "Conversations",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object",
                                            properties: {
                                                ok: { type: "boolean" }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }, null, 2)
    },
    {
        id: "openai",
        name: "OpenAI",
        description: "Models, responses, and embeddings.",
        category: "AI",
        sourceUrl: "https://api.openai.com/v1",
        rawSpec: JSON.stringify({
            openapi: "3.0.3",
            info: { title: "OpenAI API", version: "1.0.0" },
            servers: [{ url: "https://api.openai.com/v1" }],
            components: {
                securitySchemes: {
                    bearerAuth: { type: "http", scheme: "bearer" }
                }
            },
            security: [{ bearerAuth: [] }],
            paths: {
                "/models": {
                    get: {
                        operationId: "listModels",
                        tags: ["models"],
                        summary: "List models",
                        responses: {
                            "200": {
                                description: "Models",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object",
                                            properties: {
                                                data: {
                                                    type: "array",
                                                    items: {
                                                        type: "object",
                                                        properties: {
                                                            id: { type: "string" }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                "/responses": {
                    post: {
                        operationId: "createResponse",
                        tags: ["responses"],
                        summary: "Create a response",
                        requestBody: {
                            required: true,
                            content: {
                                "application/json": {
                                    schema: {
                                        type: "object",
                                        properties: {
                                            model: { type: "string" },
                                            input: { type: "string" }
                                        },
                                        required: ["model", "input"]
                                    }
                                }
                            }
                        },
                        responses: {
                            "200": {
                                description: "Response",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object",
                                            properties: {
                                                id: { type: "string" }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }, null, 2)
    }
];
//# sourceMappingURL=catalog.js.map