"""Generate LittleWithin's original, non-anatomical week 20 illustration.

Run from the repository root with Blender 4.3:
blender -b -t 4 -P scripts/generate-illustration.py
"""

import math
from pathlib import Path

import bpy
from mathutils import Vector

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)


def material(name, color, roughness):
    item = bpy.data.materials.new(name)
    item.diffuse_color = (*color, 1)
    item.use_nodes = True
    shader = item.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    return item


skin = material("Rose clay", (0.57, 0.245, 0.173), 0.58)
crease = material("Soft rose details", (0.39, 0.125, 0.103), 0.68)
warm = material("Warm rose", (0.52, 0.199, 0.155), 0.63)
body = []


def oval(name, center, scale, material=skin, angle=0, merge=False):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, location=center)
    item = bpy.context.object
    item.name = name
    item.scale = scale
    item.rotation_euler[1] = math.radians(angle)
    item.data.materials.append(material)
    for face in item.data.polygons:
        face.use_smooth = True
    if merge:
        body.append(item)
    return item


def limb(name, start, end, width, depth, merge=True, finish=skin):
    first, second = Vector(start), Vector(end)
    vector = second - first
    item = oval(name, (first + second) / 2, (width, depth, vector.length / 2 + width * 0.60),
                material=finish, merge=merge)
    item.rotation_euler = vector.to_track_quat("Z", "Y").to_euler()
    return item


def line(name, points, thickness, finish):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 12
    curve.bevel_depth = thickness
    curve.bevel_resolution = 3
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for point, position in zip(spline.bezier_points, points):
        point.co = position
        point.handle_left_type = "AUTO"
        point.handle_right_type = "AUTO"
    item = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(item)
    curve.materials.append(finish)


oval("Head", (-0.36, 0.02, 0.63), (0.53, 0.415, 0.49), angle=-22, merge=True)
oval("Cheek and chin", (-0.035, -0.045, 0.43), (0.31, 0.315, 0.29), angle=-14, merge=True)
oval("Forehead", (0.005, -0.09, 0.7), (0.195, 0.27, 0.24), angle=-28, merge=True)
oval("Nose bridge", (0.17, -0.19, 0.52), (0.1, 0.112, 0.125), angle=-36, merge=True)
oval("Nose tip", (0.239, -0.205, 0.467), (0.075, 0.083, 0.058), merge=True)
oval("Neck", (-0.255, 0.063, 0.159), (0.22, 0.244, 0.25), angle=-36, merge=True)
oval("Curved torso", (-0.23, 0.055, -0.24), (0.395, 0.326, 0.525), angle=-29, merge=True)
oval("Lower torso", (0.08, 0.075, -0.524), (0.35, 0.32, 0.345), angle=-58, merge=True)
oval("Upper back", (-0.44, 0.075, -0.09), (0.24, 0.28, 0.34), angle=-12, merge=True)

# Far leg, then the near leg in a curled position.
limb("Far thigh", (0.15, 0.225, -0.56), (0.63, 0.202, -0.292), 0.19, 0.18)
limb("Far shin", (0.63, 0.202, -0.29), (0.61, 0.182, -0.75), 0.122, 0.126)
oval("Far foot", (0.51, 0.155, -0.835), (0.218, 0.10, 0.091), angle=-14, merge=True)
limb("Near thigh", (0.135, -0.14, -0.594), (0.576, -0.272, -0.357), 0.213, 0.192)
oval("Near knee", (0.592, -0.273, -0.35), (0.191, 0.184, 0.192), merge=True)
limb("Near shin", (0.612, -0.284, -0.405), (0.397, -0.379, -0.793), 0.126, 0.135)
oval("Near foot", (0.267, -0.416, -0.848), (0.189, 0.108, 0.083), angle=-13, merge=True)
for index in range(5):
    radius = 0.046 - index * 0.004
    x, y = (0.097 + index * 0.014, -0.471 + index * 0.036)
    oval(f"Toe {index + 1}", (x, y, -0.866 + index * 0.009), (radius, radius * 0.82, radius * 0.79))

# Far arm curves up beside the face. Near arm rests across the chest.
limb("Far upper arm", (-0.145, 0.22, 0.056), (0.193, 0.31, -0.146), 0.118, 0.123)
limb("Far forearm", (0.193, 0.31, -0.146), (0.403, 0.182, 0.229), 0.101, 0.093)
oval("Far palm", (0.374, 0.135, 0.276), (0.108, 0.084, 0.105), angle=-20, merge=True)
limb("Near upper arm", (-0.297, -0.21, 0.057), (-0.265, -0.426, -0.217), 0.138, 0.128)
oval("Near elbow", (-0.255, -0.429, -0.209), (0.118, 0.112, 0.123), merge=True)
limb("Near forearm", (-0.235, -0.444, -0.204), (0.204, -0.414, 0.053), 0.101, 0.092)
oval("Near palm", (0.252, -0.414, 0.112), (0.115, 0.081, 0.092), angle=18, merge=True)
for index in range(4):
    x = 0.239 + index * 0.042
    z = 0.165 - index * 0.014
    limb(f"Finger {index + 1}", (x, -0.426, z), (x + 0.017, -0.393, z + 0.063 - index * 0.005),
         0.026 - index * 0.002, 0.024, merge=False)
limb("Thumb", (0.23, -0.465, 0.093), (0.299, -0.475, 0.101), 0.026, 0.025, merge=False)

bpy.ops.object.select_all(action="DESELECT")
for part in body:
    part.select_set(True)
bpy.context.view_layer.objects.active = body[0]
bpy.ops.object.join()
combined = bpy.context.object
combined.name = "Curled developmental illustration"
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
remesh = combined.modifiers.new("Blend intersecting forms", "REMESH")
remesh.mode = "VOXEL"
remesh.voxel_size = 0.016
bpy.ops.object.modifier_apply(modifier=remesh.name)
smooth = combined.modifiers.new("Soften silhouette", "SMOOTH")
smooth.factor = 1.08
smooth.iterations = 13
bpy.ops.object.modifier_apply(modifier=smooth.name)
for polygon in combined.data.polygons:
    polygon.use_smooth = True

oval("Ear", (-0.303, -0.384, 0.534), (0.118, 0.058, 0.142), angle=-12)
oval("Inner ear", (-0.268, -0.435, 0.536), (0.057, 0.017, 0.080), material=warm, angle=-13)
line("Ear rim", [(-0.26, -0.438, 0.613), (-0.326, -0.439, 0.621),
                 (-0.367, -0.431, 0.549), (-0.313, -0.444, 0.466)], 0.017, skin)
line("Closed eyelid", [(-0.041, -0.362, 0.587), (0.029, -0.354, 0.554),
                       (0.095, -0.327, 0.559), (0.134, -0.291, 0.581)], 0.008, crease)
oval("Lip", (0.175, -0.263, 0.369), (0.078, 0.067, 0.032), material=warm, angle=-7)
line("Mouth", [(0.113, -0.318, 0.365), (0.164, -0.330, 0.36), (0.227, -0.283, 0.364)], 0.007, crease)
oval("Nostril", (0.233, -0.278, 0.435), (0.023, 0.012, 0.01), material=crease)

output = Path("public/models/week-20.glb")
output.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(output), export_format="GLB", export_materials="EXPORT")
