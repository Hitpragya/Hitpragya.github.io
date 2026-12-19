"""Synthetic scan for offline study. Run python patrol_scan.py --export > patrol.json.
In a sourced ROS 2 environment, run python patrol_scan.py to publish on
/patrol_demo/scan at 5 Hz. Inspect in RViz with fixed frame demo_laser.
Use a separate demo environment. No motor commands or robot topics are used.
"""
import json
import math
import sys


def scan(step):
    # Pose along a 4 m corridor, two walls at y = +/-1.5, end wall at x = 5.
    x = step / 10
    ranges = []
    for i in range(181):
        a = math.radians(i - 90)
        c, s = math.cos(a), math.sin(a)
        distance = min((5-x)/max(c, 1e-10), 1.5/max(abs(s), 1e-10))
        # Nearest intersection with a post at (3, 0.6), radius 0.25 m.
        along = (3-x)*c + 0.6*s
        cross = (3-x)*s - 0.6*c
        if abs(cross) <= 0.25 and along > 0:
            distance = min(distance, along - math.sqrt(0.25**2 - cross**2))
        ranges.append(round(distance, 4))
    return dict(angle_min=-math.pi/2, angle_max=math.pi/2,
                angle_increment=math.pi/180, range_min=0.1, range_max=8.0,
                ranges=ranges)


def main():
    import rclpy
    from sensor_msgs.msg import LaserScan
    rclpy.init()
    node = rclpy.create_node("patrol_scan_demo")
    publisher = node.create_publisher(LaserScan, "/patrol_demo/scan", 10)
    step = 0

    def tick():
        nonlocal step
        msg = LaserScan(**scan(step))
        msg.header.stamp = node.get_clock().now().to_msg()
        msg.header.frame_id = "demo_laser"
        msg.scan_time = 0.2
        publisher.publish(msg)
        step = (step + 1) % 41

    node.create_timer(0.2, tick)
    try:
        rclpy.spin(node)
    finally:
        node.destroy_node()
        if rclpy.ok():
            rclpy.shutdown()


if __name__ == "__main__":
    if "--export" in sys.argv:
        print(json.dumps([scan(i) for i in range(41)], separators=(",", ":")))
    else:
        main()
