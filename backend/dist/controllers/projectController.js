"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProjectStatus = exports.getProjects = exports.createProject = void 0;
const index_1 = require("../index");
const createProject = async (req, res) => {
    const { title, description, budget, clientId, status } = req.body;
    try {
        const project = await index_1.prisma.decorProject.create({
            data: {
                title,
                description,
                budget,
                clientId,
                status: status || 'ENQUIRY',
            },
        });
        res.status(201).json(project);
    }
    catch (error) {
        res.status(400).json({ error: 'Failed to create project' });
    }
};
exports.createProject = createProject;
const getProjects = async (req, res) => {
    try {
        const projects = await index_1.prisma.decorProject.findMany({
            include: { client: true },
        });
        res.json(projects);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
};
exports.getProjects = getProjects;
const updateProjectStatus = async (req, res) => {
    const id = req.params.id;
    const { status } = req.body;
    try {
        const project = await index_1.prisma.decorProject.update({
            where: { id },
            data: { status },
        });
        res.json(project);
    }
    catch (error) {
        res.status(400).json({ error: 'Failed to update project status' });
    }
};
exports.updateProjectStatus = updateProjectStatus;
