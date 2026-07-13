namespace Physio

/// Pure kinematic math over pose-estimation landmarks.
/// Everything here is total: no input can produce NaN or throw.
module PoseMath =

    /// A single 3D coordinate point from the pose-estimation model
    /// (normalized image space: x/y in [0,1], z is relative depth).
    type Landmark = { x: float; y: float; z: float }

    [<RequireQualifiedAccess>]
    module Vector =
        let sub (a: Landmark) (b: Landmark) : Landmark =
            { x = a.x - b.x; y = a.y - b.y; z = a.z - b.z }

        /// Dot product projected onto the camera plane (2D).
        let dot2D (u: Landmark) (v: Landmark) = u.x * v.x + u.y * v.y

        let mag2D (u: Landmark) = sqrt (u.x * u.x + u.y * u.y)

    let private epsilon = 1e-9

    let radToDeg (r: float) = r * 180.0 / System.Math.PI

    /// Interior joint angle at `vertex` formed by the rays vertex->a and
    /// vertex->c, projected on the camera plane. Result is absolute degrees
    /// in [0, 180]. Degenerate input (coincident points) yields 0, never NaN.
    let jointAngle (a: Landmark) (vertex: Landmark) (c: Landmark) : float =
        let u = Vector.sub a vertex
        let v = Vector.sub c vertex
        let mu = Vector.mag2D u
        let mv = Vector.mag2D v
        if mu < epsilon || mv < epsilon then 0.0
        else
            let cosTheta = Vector.dot2D u v / (mu * mv)
            // Floating error can push |cos| just past 1, which makes acos NaN.
            let clamped = max -1.0 (min 1.0 cosTheta)
            let deg = abs (radToDeg (acos clamped))
            if System.Double.IsNaN deg then 0.0 else deg

    /// Deviation of the trunk line (shoulder -> hip) from vertical, in degrees.
    /// 0 = perfectly upright. Uses image coordinates where y grows downward.
    let trunkDeviation (shoulder: Landmark) (hip: Landmark) : float =
        let dx = shoulder.x - hip.x
        let dy = shoulder.y - hip.y
        let m = sqrt (dx * dx + dy * dy)
        if m < epsilon then 0.0
        else
            let cosT = max -1.0 (min 1.0 (-dy / m))
            let deg = radToDeg (acos cosT)
            if System.Double.IsNaN deg then 0.0 else deg

    let midpoint (a: Landmark) (b: Landmark) : Landmark =
        { x = (a.x + b.x) / 2.0
          y = (a.y + b.y) / 2.0
          z = (a.z + b.z) / 2.0 }
